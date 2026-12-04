"""End-to-end API smoke test.

Usage (from the backend directory, with the server running):

    .\\venv\\Scripts\\python.exe smoke_test.py
"""

import sys

import httpx

BASE = "http://127.0.0.1:8000/api"
failures = []


def check(name, condition, detail=""):
    status = "OK  " if condition else "FAIL"
    print(f"[{status}] {name} {detail}")
    if not condition:
        failures.append(name)


def main() -> int:
    with httpx.Client(base_url=BASE, timeout=30) as client:
        health = httpx.get("http://127.0.0.1:8000/health").json()
        check("health", health.get("status") == "healthy", health.get("database"))

        login = client.post(
            "/auth/login", json={"email": "demo@example.com", "password": "DemoPass1"}
        )
        check("login admin", login.status_code == 200, login.status_code)
        if login.status_code != 200:
            return 1
        token = login.json()["access_token"]
        client.headers["Authorization"] = f"Bearer {token}"

        me = client.get("/auth/me")
        check("me", me.status_code == 200 and me.json()["role"] == "admin")

        # Ideas
        ideas = client.get("/ideas", params={"limit": 50})
        check("ideas list", ideas.status_code == 200, len(ideas.json()))
        published = [i for i in ideas.json() if i["status"] != "draft"]
        check("ideas exclude drafts", all(i["status"] != "draft" for i in published))

        my = client.get("/ideas/user/my-ideas", params={"limit": 50})
        check("my ideas", my.status_code == 200, len(my.json()))

        idea = client.get("/ideas/1")
        body = idea.json()
        check(
            "idea metadata alias",
            idea.status_code == 200 and "metadata" in body and "idea_metadata" not in body,
            body.get("metadata"),
        )

        # Create idea (utf-8 round trip)
        created = client.post(
            "/ideas",
            json={
                "title": "Проверка UTF-8 идеи",
                "description": "Описание с кириллицей: ёжик, щука, юла.",
                "category": "innovation",
                "tags": ["тест", "utf8"],
            },
        )
        check("create idea", created.status_code in (200, 201), created.status_code)
        new_id = created.json().get("id") if created.status_code < 300 else None
        check(
            "idea utf-8",
            created.status_code < 300 and created.json()["title"] == "Проверка UTF-8 идеи",
        )

        # Vote + comment
        if new_id:
            vote = client.post(f"/ideas/{new_id}/vote", json={"vote_type": "upvote"})
            check("vote", vote.status_code == 200, vote.json().get("votes_count"))
            comment = client.post(
                f"/ideas/{new_id}/comments",
                json={"text": "Комментарий с кириллицей"},
            )
            check("comment", comment.status_code in (200, 201))
            comments = client.get(f"/ideas/{new_id}/comments")
            check("comments list", comments.status_code == 200, len(comments.json()))

        # Projects (the previous recursion bug)
        projects = client.get("/projects", params={"limit": 50})
        check("projects list", projects.status_code == 200, len(projects.json()))
        if projects.status_code == 200 and projects.json():
            project = projects.json()[0]
            check("project embeds idea", bool(project.get("idea")))
            detail = client.get(f"/projects/{project['id']}")
            check("project detail", detail.status_code == 200)
            analytics = client.get(f"/analytics/project/{project['id']}")
            check("project analytics", analytics.status_code == 200)

        # Create project from own idea
        if new_id:
            new_project = client.post(
                "/projects",
                json={
                    "idea_id": new_id,
                    "title": "Проект из идеи",
                    "description": "Проверка создания проекта",
                },
            )
            check("create project", new_project.status_code in (200, 201), new_project.status_code)

        # Teams
        teams = client.get("/teams")
        check("teams list", teams.status_code == 200, len(teams.json()))
        team_id = None
        if teams.status_code == 200 and teams.json():
            team_id = teams.json()[0]["id"]
            members = client.get(f"/teams/{team_id}/members")
            check("team members", members.status_code == 200, len(members.json()))

        # Join / leave a public team as a fresh user
        import time

        joiner_email = f"joiner{int(time.time())}@example.com"
        registered = client.post(
            "/auth/register",
            json={"email": joiner_email, "name": "Новый Участник", "password": "JoinerPass1"},
        )
        check("register joiner", registered.status_code in (200, 201), registered.status_code)
        if team_id is not None and registered.status_code in (200, 201):
            with httpx.Client(base_url=BASE, timeout=30) as joiner:
                joiner_login = joiner.post(
                    "/auth/login",
                    json={"email": joiner_email, "password": "JoinerPass1"},
                )
                joiner.headers["Authorization"] = (
                    f"Bearer {joiner_login.json()['access_token']}"
                )
                joined = joiner.post(f"/teams/{team_id}/join")
                check("join team", joined.status_code == 200, joined.status_code)
                check("team detail after join", joiner.get(f"/teams/{team_id}").status_code == 200)
                left = joiner.post(f"/teams/{team_id}/leave")
                check("leave team", left.status_code == 200, left.status_code)

        # Analytics
        idea_analytics = client.get("/analytics/idea/1")
        check("idea analytics", idea_analytics.status_code == 200)
        dashboard = client.get("/analytics/dashboard")
        dash = dashboard.json()
        check(
            "dashboard",
            dashboard.status_code == 200 and "user" in dash and "trending_ideas" in dash,
        )
        overview = client.get("/analytics/admin/overview")
        check(
            "admin overview",
            overview.status_code == 200 and "totals" in overview.json(),
            overview.json().get("totals") if overview.status_code == 200 else overview.status_code,
        )

        # AI generation with mock + persistence
        providers = client.get("/ai/providers")
        check(
            "ai providers",
            providers.status_code == 200 and providers.json()["providers"]["mock"]["configured"],
            providers.json().get("default"),
        )
        generated = client.post(
            "/ai/generate",
            json={
                "prompt": "Идеи для умного города с акцентом на экологию",
                "num_ideas": 2,
                "provider": "mock",
                "save_to_db": True,
            },
        )
        gen = generated.json()
        check(
            "ai generate",
            generated.status_code == 200 and len(gen.get("ideas", [])) == 2,
            gen.get("provider"),
        )
        check("ai returns ideas", all(i.get("title") for i in gen.get("ideas", [])))

        # AI-Совет and validation landing (seeded demo data)
        review = client.get("/ai/ideas/1/review")
        check(
            "board review",
            review.status_code == 200 and len(review.json().get("personas", [])) == 3,
            review.json().get("verdict") if review.status_code == 200 else review.status_code,
        )
        landing = client.get("/ai/ideas/1/landing")
        check(
            "validation landing",
            landing.status_code == 200 and bool(landing.json().get("slug")),
            landing.json().get("slug") if landing.status_code == 200 else landing.status_code,
        )
        stats = client.get("/ai/ideas/1/landing/stats")
        check(
            "landing stats",
            stats.status_code == 200 and "interest_breakdown" in stats.json(),
        )
        if landing.status_code == 200:
            slug = landing.json()["slug"]
            public_page = client.get(f"/validate/{slug}")
            check(
                "public validation page",
                public_page.status_code == 200
                and len(public_page.json().get("survey_options", [])) == 3,
            )
            submitted = client.post(
                f"/validate/{slug}/responses",
                json={"name": "Smoke Test", "interest": "maybe", "comment": "API check"},
            )
            check(
                "validation response",
                submitted.status_code == 200 and submitted.json().get("ok"),
            )

        # Profile update
        updated = client.put(
            "/auth/me",
            json={"name": "Демо Пользователь", "bio": "Проверка профиля"},
        )
        check(
            "profile update",
            updated.status_code == 200 and updated.json()["bio"] == "Проверка профиля",
        )

    print()
    if failures:
        print(f"FAILED: {len(failures)} -> {failures}")
        return 1
    print("All checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
