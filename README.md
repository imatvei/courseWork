# 🚀 AI-Powered Idea Platform

Платформа для генерации, обсуждения и реализации идей. Бэкенд — **FastAPI + PostgreSQL**,
фронтенд — **React + Vite + Tailwind CSS**. Генерация идей выполняется через
**cloud.ru Foundation Models** (OpenAI-совместимый API с моделями GigaChat); если
API-ключ не задан, автоматически используется офлайн-провайдер `mock`, поэтому
приложение работает без внешних сервисов.

## ✨ Возможности

- 🤖 Генерация идей через cloud.ru Foundation Models (GigaChat, fallback на mock)
- 🧑‍⚖️ **AI-Совет**: клиент, инвестор и техдиректор оценивают идею, выносят
  вердикт `go/pivot/stop`, критерии остановки и план на 30/60/90 дней
- 🧪 **Лендинг валидации**: AI генерирует публичную страницу спроса, собирает
  ответы посетителей и показывает конверсию
- 🔌 Прямой Sber GigaChat API как альтернативный провайдер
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
│   │   ├── llm_service.py  # cloud.ru / GigaChat / mock / другие провайдеры
│   │   ├── analytics.py    # сервис аналитики
│   │   └── routers/        # auth, ideas, projects, teams, ai, validation, analytics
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

AI_PROVIDER=cloudru
AI_FALLBACK_TO_MOCK=true
CLOUDRU_API_KEY=
CLOUDRU_BASE_URL=https://foundation-models.api.cloud.ru/v1
CLOUDRU_MODEL=GigaChat/GigaChat-4-708B-A41
CLOUDRU_TEMPERATURE=0.5
CLOUDRU_MAX_TOKENS=4096
CLOUDRU_PROVIDER_SORT=price
CLOUDRU_TIMEOUT=120
CLOUDRU_VERIFY_SSL=true
CLOUDRU_TRUST_ENV=false
```

`fronted/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_URL=http://localhost:8000
```

### AI-провайдер cloud.ru

1. Зарегистрируйтесь в [console.cloud.ru](https://console.cloud.ru).
2. Откройте **AI Factory → Foundation Models → API-ключи**.
3. Создайте сервисный аккаунт и API-ключ, сохраните **Key Secret**.
4. Запишите его в `backend/.env`:

```env
CLOUDRU_API_KEY=ваш_ключ
AI_PROVIDER=cloudru
```

Ключ передаётся в заголовке `Authorization: Bearer <key>` на
`https://foundation-models.api.cloud.ru/v1/chat/completions`. Параметр
`CLOUDRU_PROVIDER_SORT=price` просит cloud.ru выбрать самого дешёвого
провайдера модели. Без ключа используется `mock` — детерминированная
офлайн-генерация идей.

`CLOUDRU_TRUST_ENV=false` означает прямое подключение к cloud.ru с игнорированием
переменных `HTTP_PROXY`/`HTTPS_PROXY`. Если cloud.ru доступен только через
VPN-прокси, установите `CLOUDRU_TRUST_ENV=true` и перезапустите backend.

Прямой Sber GigaChat API остаётся доступен как альтернатива: заполните
`GIGACHAT_CLIENT_ID` и `GIGACHAT_CLIENT_SECRET` из
[GigaChat Studio](https://developers.sber.ru/portal/products/gigachat) и
установите `AI_PROVIDER=gigachat`.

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

Скрипт пересоздаёт таблицы (только для локальной разработки) и создаёт аккаунты,
4 идеи, команду, проект, готовый AI-Совет и демонстрационный лендинг
`http://localhost:5173/validate/smart-waste-demo`.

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

Ключ cloud.ru можно передать через переменные окружения оболочки:

```powershell
$env:CLOUDRU_API_KEY="..."
docker compose -f docker_compose.yml up --build
```

Для прямого Sber GigaChat API используйте `GIGACHAT_CLIENT_ID` и
`GIGACHAT_CLIENT_SECRET` и задайте `AI_PROVIDER=gigachat`.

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

# Генерация через cloud.ru (после заполнения CLOUDRU_API_KEY)
Invoke-RestMethod -Uri http://localhost:8000/api/ai/generate -Method Post `
  -Headers @{ Authorization = "Bearer $($login.access_token)" } `
  -ContentType 'application/json' `
  -Body '{"prompt":"Идеи для умного города","num_ideas":3,"provider":"cloudru","save_to_db":true}'

# AI-Совет по идее №1 (вердикт, оценка, критерии остановки, план)
Invoke-RestMethod -Uri http://localhost:8000/api/ai/ideas/1/review -Method Post `
  -Headers @{ Authorization = "Bearer $($login.access_token)" }

# Создать публичный лендинг валидации для своей идеи
Invoke-RestMethod -Uri http://localhost:8000/api/ai/ideas/1/landing -Method Post `
  -Headers @{ Authorization = "Bearer $($login.access_token)" } `
  -ContentType 'application/json' `
  -Body '{"regenerate":false}'

# Публичная страница и ответ посетителя (без авторизации)
Invoke-RestMethod -Uri http://localhost:8000/api/validate/smart-waste-demo
Invoke-RestMethod -Uri http://localhost:8000/api/validate/smart-waste-demo/responses -Method Post `
  -ContentType 'application/json' `
  -Body '{"name":"Иван","interest":"yes","comment":"Хочу попробовать"}'
```

## 🧰 Технологии

| Слой | Технологии |
|------|-----------|
| Backend | FastAPI 0.109, SQLAlchemy 2, Pydantic 2, psycopg 3, Alembic |
| Auth | JWT (python-jose), passlib + bcrypt |
| AI | cloud.ru Foundation Models (httpx, OpenAI-compatible), Sber GigaChat, mock fallback |
| Frontend | React 18, Vite 5, React Router 6, Tailwind CSS 3, Heroicons |
