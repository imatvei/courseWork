# 🚀 AI-Powered Idea Platform

Платформа для генерации, обсуждения и реализации идей. Бэкенд — **FastAPI + PostgreSQL**,
фронтенд — **React + Vite + Tailwind CSS**. Генерация идей выполняется через
**Sber GigaChat**; если ключи не заданы, автоматически используется офлайн-провайдер
`mock`, поэтому приложение работает без внешних сервисов.

## ✨ Возможности

- 🤖 Генерация идей через Sber GigaChat (с fallback на mock)
- 💡 Создание идей, категории, теги, голосование, комментарии
- 🎯 Преобразование идей в проекты, этапы и прогресс
- 👥 Команды и участники
- 📊 Аналитика: обзор пользователя, тренды, использование AI
- 🔐 JWT-аутентификация (access + refresh токены)
- 🌗 Светлая и тёмная темы

## 🏗️ Структура проекта

```
project/
├── backend/            # FastAPI-приложение
│   ├── app/
│   │   ├── main.py         # точка входа, роутеры, health-check
│   │   ├── models.py       # SQLAlchemy-модели
│   │   ├── schemas.py      # Pydantic-схемы
│   │   ├── llm_service.py  # GigaChat / mock / опциональные провайдеры
│   │   ├── analytics.py    # сервис аналитики
│   │   └── routers/        # auth, ideas, projects, teams, ai, analytics
│   ├── alembic/            # миграции
│   ├── requirements.txt
│   └── Dockerfile
├── fronted/            # React + Vite (историческое имя папки)
│   ├── src/
│   │   ├── App.jsx, main.jsx
│   │   ├── contexts/       # Auth, Theme, Notification
│   │   ├── components/     # layout, guards, spinner
│   │   ├── pages/          # дашборд, идеи, проекты, команды, AI, ...
│   │   └── services/api.js # клиент API
│   └── Dockerfile
└── docker_compose.yml
```

## ⚙️ Переменные окружения

`backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:ПАРОЛЬ@localhost:5432/ideaplatform
SECRET_KEY=change-me
ENVIRONMENT=development
DEBUG=true

AI_PROVIDER=gigachat
AI_FALLBACK_TO_MOCK=true
GIGACHAT_CLIENT_ID=
GIGACHAT_CLIENT_SECRET=
GIGACHAT_SCOPE=GIGACHAT_API_PERS
GIGACHAT_MODEL=GigaChat
GIGACHAT_VERIFY_SSL=false
```

`fronted/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_URL=http://localhost:8000
```

Ключи GigaChat выдаются в
[GigaChat Studio](https://developers.sber.ru/portal/products/gigachat). Без них
используется `mock` — детерминированная офлайн-генерация идей.

## ▶️ Запуск локально (Windows)

### 1. PostgreSQL

Убедитесь, что сервер PostgreSQL запущен и база `ideaplatform` существует:

```powershell
# при необходимости создайте БД
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres ideaplatform
```

Таблицы создаются автоматически при старте бэкенда в режиме `development`
(или примените миграции: `alembic upgrade head`).

### 2. Бэкенд

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1   # или: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- Health: http://localhost:8000/health

### 3. Фронтенд

```powershell
cd fronted
npm install
npm run dev
```

Приложение: http://localhost:5173

### 4. Первый вход

Откройте http://localhost:5173/register и создайте аккаунт. Пароль должен содержать
минимум 8 символов, заглавную и строчную буквы и цифру.

### 5. Демо-данные (необязательно)

Чтобы наполнить базу примерами идей, проектов и команд:

```powershell
cd backend
.\venv\Scripts\python.exe seed_demo.py
```

Скрипт пересоздаёт таблицы (только для локальной разработки) и создаёт аккаунты:

| Роль | Email | Пароль |
|------|-------|--------|
| Администратор | `demo@example.com` | `DemoPass1` |
| Пользователь | `analyst@example.com` | `Analyst1` |

### 6. Проверка API

При запущенном бэкенде:

```powershell
cd backend
.\venv\Scripts\python.exe smoke_test.py
```

Скрипт проверяет регистрацию, вход, идеи, голосование, комментарии, проекты,
команды, аналитику, AI-генерацию и обновление профиля.


## 🐳 Запуск через Docker Compose

```powershell
docker compose -f docker_compose.yml up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- PostgreSQL: localhost:5432

Ключи GigaChat можно передать через переменные окружения оболочки:

```powershell
$env:GIGACHAT_CLIENT_ID="..."
$env:GIGACHAT_CLIENT_SECRET="..."
docker compose -f docker_compose.yml up --build
```

## 🧪 Примеры запросов к API

```powershell
# Регистрация
Invoke-RestMethod -Uri http://localhost:8000/api/auth/register -Method Post `
  -ContentType 'application/json' `
  -Body '{"email":"student@example.com","name":"Студент","password":"TestPass1"}'

# Вход
$login = Invoke-RestMethod -Uri http://localhost:8000/api/auth/login -Method Post `
  -ContentType 'application/json' `
  -Body '{"email":"student@example.com","password":"TestPass1"}'

# Генерация идей (mock работает без ключей)
Invoke-RestMethod -Uri http://localhost:8000/api/ai/generate -Method Post `
  -Headers @{ Authorization = "Bearer $($login.access_token)" } `
  -ContentType 'application/json' `
  -Body '{"prompt":"Идеи для умного города","num_ideas":3,"provider":"mock","save_to_db":true}'
```

## 🧰 Технологии

| Слой | Технологии |
|------|-----------|
| Backend | FastAPI 0.109, SQLAlchemy 2, Pydantic 2, psycopg 3, Alembic |
| Auth | JWT (python-jose), passlib + bcrypt |
| AI | Sber GigaChat (httpx + OAuth), mock fallback |
| Frontend | React 18, Vite 5, React Router 6, Tailwind CSS 3, Heroicons |
