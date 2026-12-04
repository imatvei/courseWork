"""
Create a clean demo dataset.

Usage (from the backend directory):

    .\\venv\\Scripts\\python.exe seed_demo.py

WARNING: this drops and recreates all tables. It is intended for local
development / coursework demonstrations only.
"""

from datetime import datetime, timedelta

from app import models
from app.auth import get_password_hash
from app.database import Base, SessionLocal, engine


def seed() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        demo = models.User(
            email="demo@example.com",
            name="Демо Пользователь",
            password_hash=get_password_hash("DemoPass1"),
            role="admin",
            is_active=True,
            email_verified=True,
        )
        analyst = models.User(
            email="analyst@example.com",
            name="Анна Аналитик",
            password_hash=get_password_hash("Analyst1"),
            role="user",
            is_active=True,
            email_verified=True,
        )
        db.add_all([demo, analyst])
        db.commit()
        db.refresh(demo)
        db.refresh(analyst)

        now = datetime.now()

        idea_eco = models.Idea(
            author_id=demo.id,
            title="Умная сортировка отходов",
            description=(
                "Мобильное приложение с компьютерным зрением, которое помогает "
                "определять тип отхода по фотографии и подсказывает ближайший "
                "пункт приёма вторсырья."
            ),
            category="innovation",
            tags=["ai", "экология", "город"],
            status="approved",
            votes_count=12,
            comments_count=1,
            views_count=48,
            idea_metadata={"source": "demo"},
            ai_analysis={
                "provider": "cloudru",
                "model": "GigaChat/GigaChat-4-708B-A41",
                "advantages": [
                    "Снижает долю неправильно отсортированных отходов",
                    "Повышает вовлечённость горожан",
                ],
                "risks": ["Требуется качественный датасет изображений"],
                "implementation_steps": [
                    "Собрать датасет и обучить модель",
                    "Запустить пилот в одном районе",
                    "Масштабировать на город",
                ],
            },
            published_at=now - timedelta(days=5),
        )
        idea_elder = models.Idea(
            author_id=demo.id,
            title="Мобильный помощник для пожилых людей",
            description=(
                "Простое приложение с крупными кнопками для вызова врача, "
                "напоминаний о лекарствах и связи с родственниками."
            ),
            category="product",
            tags=["health", "accessibility"],
            status="submitted",
            votes_count=5,
            comments_count=0,
            views_count=19,
            published_at=now - timedelta(days=2),
        )
        idea_volunteer = models.Idea(
            author_id=demo.id,
            title="Геймификация волонтёрства в вузе",
            description=(
                "Система баллов и достижений за участие в социальных проектах, "
                "которые можно обменивать на мерч и приоритетную запись на курсы."
            ),
            category="improvement",
            tags=["education", "gamification"],
            status="draft",
            votes_count=0,
            comments_count=0,
            views_count=0,
            ai_analysis={
                "provider": "mock",
                "model": "mock",
                "advantages": ["Повышает мотивацию студентов"],
                "risks": ["Нужна честная система начисления баллов"],
                "implementation_steps": ["Согласовать правила", "Запустить пилот"],
            },
        )
        idea_library = models.Idea(
            author_id=analyst.id,
            title="Открытая библиотека студенческих идей",
            description=(
                "Каталог идей с поиском, тегами и возможностью продолжить "
                "разработку лучших предложений межвузовскими командами."
            ),
            category="innovation",
            tags=["education", "opensource"],
            status="under_review",
            votes_count=8,
            comments_count=0,
            views_count=31,
            published_at=now - timedelta(days=1),
        )
        db.add_all([idea_eco, idea_elder, idea_volunteer, idea_library])
        db.commit()
        for idea in (idea_eco, idea_elder, idea_volunteer, idea_library):
            db.refresh(idea)

        team = models.Team(
            name="Эко-инициативы",
            description="Команда, развивающая городские экологические сервисы.",
            is_public=True,
        )
        db.add(team)
        db.commit()
        db.refresh(team)

        db.add_all(
            [
                models.TeamMember(team_id=team.id, user_id=demo.id, role="owner"),
                models.TeamMember(team_id=team.id, user_id=analyst.id, role="member"),
            ]
        )

        project = models.Project(
            idea_id=idea_eco.id,
            team_id=team.id,
            owner_id=demo.id,
            title="Эко-сортировка: пилот",
            description="Пилотный запуск сервиса распознавания отходов.",
            status="active",
            progress=45,
            start_date=now - timedelta(days=4),
            end_date=now + timedelta(days=30),
            milestones=[
                {
                    "id": 1,
                    "title": "Собрать датасет",
                    "completed": True,
                    "due_date": (now - timedelta(days=2)).isoformat(),
                },
                {
                    "id": 2,
                    "title": "Обучить модель",
                    "completed": False,
                    "due_date": (now + timedelta(days=10)).isoformat(),
                },
                {
                    "id": 3,
                    "title": "Запустить пилот",
                    "completed": False,
                    "due_date": (now + timedelta(days=25)).isoformat(),
                },
            ],
            resources={"budget": 150000, "people": 4},
        )
        db.add(project)
        db.commit()
        db.refresh(project)

        db.add(
            models.Comment(
                idea_id=idea_eco.id,
                user_id=analyst.id,
                text="Отличная идея! Можно добавить карту пунктов приёма.",
            )
        )
        db.commit()

        print("Demo data created")
        print("   admin:   demo@example.com / DemoPass1")
        print("   user:    analyst@example.com / Analyst1")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
