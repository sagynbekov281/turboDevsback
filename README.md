# TURBO DEVS — backend (Node.js + Express + MongoDB)
API для сайта и админ-панели. Структура: `src/{config,controllers,middleware,models,routes,seed,services,utils}`.

## Запуск
1. `cp .env.example .env` и заполнить MONGODB_URI, ADMIN_PASSWORD, CLIENT_ORIGINS
2. `npm install` → `npm start` (порт 4000)
При первом запуске в базу добавляются редактируемые заглушки (`src/seed/defaults.js`).

## Render
Web Service: Build `npm install`, Start `npm start`, Health check `/health`.
Env: MONGODB_URI, ADMIN_PASSWORD, JWT_SECRET, CLIENT_ORIGINS (адреса сайта и админки через запятую).

## API
Публичное: `GET /api/content`, `POST /api/leads`, `GET /media/:id`
Админ (Bearer): `POST /api/admin/login`, `/settings`, `/leads`, `/items/:kind`, `/items`, `/upload`
