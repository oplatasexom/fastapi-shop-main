# FastAPI Shop 🛍️

Демо интернет-магазина: **FastAPI** на бэкенде и **React + TypeScript (Vite)** на фронтенде. Каталог товаров с фильтрацией по категориям, страница товара и корзина с подсчётом на сервере. Проект сфокусирован на чистой слоистой архитектуре и аккуратном UI, без лишней функциональности (аутентификации, заказов и платежей нет — это витрина + корзина).

## 🧱 Стек

- **Backend:** FastAPI, SQLAlchemy 2, Pydantic v2, SQLite, Uvicorn
- **Frontend:** React 19, TypeScript, Vite 7, React Router 7 (без внешних UI-библиотек, стили — CSS Modules)
- **Инфраструктура:** Docker Compose, Nginx (reverse proxy + отдача статики), Certbot (SSL)

## ✨ Возможности

- Каталог товаров с фильтрацией по категориям
- Страница товара с выбором количества
- Корзина: хранится в `localStorage`, а состав, подытоги и сумма считаются на бэкенде
- Изменение количества и удаление позиций в корзине
- Три способа добавления товара из каталога:
  - по одной штуке кнопкой «В корзину»;
  - в нужном количестве через степпер «− N +» прямо в карточке;
  - массовый выбор нескольких товаров чекбоксами → «Добавить в корзину (N)» одним запросом
- Анимация добавления: кнопка → «✓ Добавлено», подпрыгивающий счётчик в шапке (с учётом `prefers-reduced-motion`)
- Наполнение базы демо-данными через `seed.py`

## 🗂️ Структура

```
fastapi-shop/
├── backend/                # FastAPI-приложение
│   └── app/
│       ├── main.py         # сборка приложения, CORS, роутеры, /health
│       ├── config.py       # настройки (pydantic-settings, .env)
│       ├── database.py     # движок SQLAlchemy и сессии
│       ├── router/         # products, categories, cart
│       ├── servises/       # бизнес-логика
│       ├── repozitories/   # доступ к данным
│       ├── schemas/        # Pydantic-схемы
│       └── models/         # ORM-модели
│   └── seed.py             # наполнение БД демо-данными
├── frontend/               # React + TypeScript (Vite)
│   └── src/
│       ├── pages/          # HomePage, ProductPage, CartPage
│       ├── components/     # Header, ProductCard
│       ├── context/        # CartContext
│       └── api/            # клиент REST API
├── nginx/                  # конфигурация reverse proxy
├── docker-compose.yml
└── README.md
```

## 🐳 Быстрый старт (Docker)

```bash
docker-compose up --build
```

Приложение будет доступно на **http://localhost** (Nginx проксирует фронтенд и `/api` на бэкенд). Для production через `docker-compose` задайте переменную `DOMAIN` — Certbot выпустит и продлит SSL-сертификаты.

## 💻 Локальная разработка

Нужны **Python 3.10+** и **Node.js 18+**.

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows  (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt

# .env уже содержит DATABASE_URL=sqlite:///./shop.db (локальный путь к БД)
python seed.py                  # наполнить БД демо-данными
uvicorn app.main:app --reload   # запуск на http://localhost:8000
```

Документация API: **http://localhost:8000/api/docs** (Swagger) и **/api/redoc**.

> ⚠️ **Про базу данных.** По умолчанию в `config.py` стоит путь для контейнера — `sqlite:////app/shop.db`. Для локального запуска используется `backend/.env` с `DATABASE_URL=sqlite:///./shop.db`, поэтому и `uvicorn`, и `seed.py` нужно запускать **из папки `backend/`**.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env             # опционально: переопределить VITE_API_URL
npm run dev                       # запуск на http://localhost:5173
```

В dev-режиме Vite проксирует `/api`, `/static` и `/health` на `http://localhost:8000`, поэтому `.env` не обязателен.

## 🔌 API

Базовый префикс — `/api`.

| Метод  | Путь                               | Описание                                  |
|--------|------------------------------------|-------------------------------------------|
| GET    | `/api/products`                    | Список товаров                            |
| GET    | `/api/products/{id}`               | Товар по ID                               |
| GET    | `/api/products/category/{id}`      | Товары выбранной категории                |
| GET    | `/api/categories`                  | Список категорий                          |
| GET    | `/api/categories/{id}`             | Категория по ID                           |
| POST   | `/api/cart`                        | Детали корзины (позиции, подытоги, сумма) |
| POST   | `/api/cart/add`                    | Добавить товар (с количеством)            |
| POST   | `/api/cart/add-bulk`               | Добавить несколько товаров одним запросом |
| PUT    | `/api/cart/update`                 | Изменить количество позиции               |
| DELETE | `/api/cart/remove/{product_id}`    | Удалить позицию                           |
| GET    | `/health`                          | Проверка работоспособности                |

Корзина хранится на клиенте (`localStorage`) как `{ product_id: quantity }` и передаётся в теле запросов; сервер валидирует товары и рассчитывает итоги.

## 🪟 Заметки для Windows

- `seed.py` печатает эмодзи, а консоль Windows по умолчанию в cp1251. Если ловите `UnicodeEncodeError` — запускайте с `PYTHONIOENCODING=utf-8`.
- Не завершайте `uvicorn --reload` убийством процесса (Task Manager / `taskkill`): дочерний воркер может осиротеть и продолжить держать порт 8000, обслуживая старый код. Останавливайте по `Ctrl+C`. Проверить, свободен ли порт: `Get-NetTCPConnection -LocalPort 8000`.
