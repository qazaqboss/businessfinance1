# MFO CRM — Система управления микрофинансовой организацией

Полнофункциональная CRM для МФО с мультитенантной архитектурой. Управление клиентами, заявками, займами и платежами.

## Быстрый старт

### Предварительные требования
- Node.js 20+
- npm 10+

### 1. Запуск backend

```bash
cd backend
npm install
npm run db:push      # Создать схему БД
npm run db:seed      # Заполнить тестовыми данными
npm run dev          # Запустить сервер (порт 4000)
```

### 2. Запуск frontend

```bash
cd frontend
npm install
npm run dev          # Запустить (порт 3000)
```

### 3. Открыть в браузере

```
http://localhost:3000
```

---

## Демо-аккаунты

| Организация        | Email                      | Пароль   | Роль              |
|--------------------|----------------------------|----------|-------------------|
| MFO Казахстан      | admin@mfo-kz.kz            | admin123 | Администратор     |
| MFO Казахстан      | manager@mfo-kz.kz          | admin123 | Кредитный менеджер |
| MFO Казахстан      | underwriter@mfo-kz.kz      | admin123 | Андеррайтер       |
| MFO Казахстан      | collector@mfo-kz.kz        | admin123 | Коллектор         |
| FinTech Group      | admin@fintech-group.kz     | admin123 | Администратор     |
| FinTech Group      | manager@fintech-group.kz   | admin123 | Кредитный менеджер |

---

## Архитектура

### Backend
- **Express.js + TypeScript** — HTTP API
- **Prisma ORM + SQLite** — база данных (легко переключить на PostgreSQL)
- **JWT** — аутентификация
- **Zod** — валидация запросов

### Frontend
- **Next.js 14 App Router** — SSR/CSR
- **Tailwind CSS** — стилизация
- **Zustand** — управление состоянием
- **Recharts** — графики
- **Axios** — HTTP клиент

### Структура проекта

```
BusinessFinance/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Схема БД
│   │   └── seed.ts             # Тестовые данные
│   └── src/
│       ├── modules/
│       │   ├── auth/           # Аутентификация
│       │   ├── clients/        # Клиенты
│       │   ├── applications/   # Заявки + скоринг
│       │   ├── loans/          # Займы
│       │   ├── payments/       # Платежи
│       │   ├── dashboard/      # Аналитика
│       │   └── organizations/  # Организации
│       ├── middleware/
│       │   ├── auth.ts         # JWT middleware
│       │   └── error.ts        # Обработка ошибок
│       ├── config.ts
│       ├── types.ts
│       └── index.ts            # Точка входа
└── frontend/
    └── src/
        ├── app/
        │   ├── login/          # Страница входа
        │   └── (dashboard)/    # Защищённые страницы
        │       ├── dashboard/  # Главная панель
        │       ├── clients/    # Клиенты
        │       ├── applications/ # Заявки
        │       ├── loans/      # Займы
        │       └── payments/   # Платежи
        ├── components/         # UI компоненты
        ├── lib/api.ts          # API клиент
        ├── store/auth.ts       # Состояние авторизации
        └── types/              # TypeScript типы
```

---

## Мультитенантность

Каждая сущность содержит поле `orgId`, связанное с таблицей `Organization`. JWT токен содержит `orgId` пользователя, и **все запросы к БД автоматически фильтруются по `orgId`**. Это гарантирует, что организации не видят данные друг друга.

### Добавление новой организации

1. Войдите как администратор системы
2. Используйте API: `POST /api/organizations`
3. Создайте пользователей для новой организации через `POST /api/auth/register` (или через seed)

---

## Скоринговая модель

Оценка кредитоспособности 0–1000 баллов:

| Фактор | Вес | Макс. баллов |
|--------|-----|-------------|
| Кредитная история (BKI) | 30% | 300 |
| Долговая нагрузка (PTI) | 20% | 200 |
| Уровень дохода | 15% | 150 |
| Тип занятости | 15% | 150 |
| Риск суммы | 10% | 100 |
| Срок кредита | 10% | 100 |

**Рейтинги риска:**
- A (800+): Отличный
- B (650–799): Хороший
- C (500–649): Средний
- D (350–499): Низкий
- E (<350): Неприемлемый

**Автоматические решения:**
- Скор ≥ 700 и сумма ≤ 2 000 000 ₸ → автоодобрение
- Скор < 350 или сумма > 10 000 000 ₸ → автоотказ
- Остальное → ручная проверка

---

## API Endpoints

```
POST   /api/auth/login
POST   /api/auth/refresh
GET    /api/auth/me

GET    /api/clients
POST   /api/clients
GET    /api/clients/:id
PATCH  /api/clients/:id
DELETE /api/clients/:id

GET    /api/applications
POST   /api/applications
GET    /api/applications/:id
POST   /api/applications/:id/score
POST   /api/applications/:id/approve
POST   /api/applications/:id/decline
POST   /api/applications/:id/assign

GET    /api/loans
GET    /api/loans/:id
GET    /api/loans/:id/schedule
POST   /api/loans/:id/close

GET    /api/payments
POST   /api/payments
GET    /api/payments/:id

GET    /api/dashboard/stats
```

---

## Переход на PostgreSQL

В `backend/.env` замените:
```
DATABASE_URL="postgresql://user:password@localhost:5432/mfo_crm"
```

В `backend/prisma/schema.prisma` замените:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Затем запустите:
```bash
npm run db:push
```

---

## Деплой в продакшн

### Backend
```bash
npm run build
NODE_ENV=production JWT_SECRET=<strong-secret> npm start
```

### Frontend
```bash
NEXT_PUBLIC_API_URL=https://your-api.com/api npm run build
npm start
```

### Важно для продакшна
- Сменить `JWT_SECRET` на случайную строку (64+ символа)
- Переключиться на PostgreSQL
- Настроить HTTPS
- Установить ограничения CORS
- Включить логирование
