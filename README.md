# Odd-Verve — Contemporary Art Marketplace (Frontend)

[English](#english) | [Українська](#українська)

---

<a id="english"></a>

## English

Client-side web application for **Odd-Verve**, a curated contemporary art marketplace connecting independent visual artists with collectors.

- **Live Demo (Vercel):** [art-project-frontend-eight.vercel.app](https://art-project-frontend-eight.vercel.app)
- **Frontend Repository:** [odd-verve-team/art-project-frontend](https://github.com/odd-verve-team/art-project-frontend)
- **Backend Repository:** [odd-verve-team/odd-verve-backend](https://github.com/odd-verve-team/odd-verve-backend)
- **Architecture & Developer Guide:** [`DEV_NOTES.md`](./DEV_NOTES.md)

### Tech Stack

- **Core:** React 19, TypeScript 6, Vite 8
- **Styling & Motion:** Tailwind CSS 4 (Mobile-First + Fluid `vw` Scaling), Framer Motion
- **State Management:** Zustand 5 (persisted auth storage & cross-store session sync)
- **Routing:** React Router DOM 7 (nested layouts, role-based guards & `RouteErrorBoundary`)
- **Forms & Media:** React Hook Form, React Image Crop (`multipart/form-data` uploads)
- **Networking & Mocking:** Axios (401 refresh interceptor with request queue), Mock Service Worker (MSW 3)
- **Quality & CI:** Vitest, ESLint, GitHub Actions (`.github/workflows/ci.yml`)

### Key Features

- **Masonry Catalog:** Aspect-ratio-balanced 2/3-column grid with server-driven filtering, sorting, and `"See More"` pagination.
- **Debounced Live Search:** Instant dropdown suggestions and synchronized grid results via `/artworks/search/`.
- **Artwork & Artist Pages:** Detailed artwork specs, `sold` status handling, read-only profile-backed purchase inquiry (`buy-artwork`), category recommendations, and public artist portfolios.
- **Passwordless OTP Auth:** Email verification (`/users/code/` → `/users/authenticate/`) with live session hydration (`/users/me/`), persisted auth migration, and automatic JWT refresh queuing on `401 Unauthorized` (public routes retry cleanly without forced login redirects).
- **Role-Based Cabinet (`/profile`):**
  - **Collectors (`user`):** Profile/address settings, E.164 country-code phone selector, avatar upload (`FormData`), optimistic favorites with rollback, deletable notifications (`DELETE /notifications/{id}/`), live `Contact Us` drawer (`POST /notifications/contact/`), and validated artist application flow (`pending` / `approved` / `rejected`).
  - **Artists (`artist`):** Portfolio & social links management, configurable 5-slot active artwork limit (`pending` + `approved`, editable in Django Admin), `Mark as sold` (`approved` → `sold`), inline artwork deletion across all statuses, and new artwork uploader with viewport-safe image cropping and numeric validation bounds.
  - **Admins (`admin`):** Dedicated `/profile/admin` moderation workspace with instant in-memory filtering/sorting, manual refresh, and live queue counters.

### Quick Start

```bash
git clone https://github.com/odd-verve-team/art-project-frontend.git
cd art-project-frontend
git switch develop
npm install
cp .env.example .env
npm run dev
```

**Environment Variables (`.env`):**

- `VITE_API_BASE_URL` *(required)* — Base URL of the Django REST API (e.g., `http://localhost:8000`).
- `VITE_USE_MOCKS` *(optional)* — Set to `'true'` to intercept API calls with MSW in-browser mocks; omit or set `'false'` to connect to the live backend.

**Scripts:** `npm run dev` (local server) · `npm run lint` (ESLint) · `npm run test` (Vitest unit tests) · `npm run build` (`tsc -b` + production bundle) · `npm run preview` (preview build).

### Autonomous Demo & QA Mode (MSW)

When `VITE_USE_MOCKS=true` is set in `.env`, **MSW** intercepts all API requests in the browser (both locally and on Vercel preview deployments) with realistic latency and in-memory state.

To test different roles on `/login`, enter an email with one of the prefixes below and **any 6-digit OTP code** (except `000000`, which triggers a validation error):

| Email Example | Role | Application Status | Unlocked Features |
| :--- | :--- | :--- | :--- |
| `user@example.com` | `user` | `null` | Collector cabinet + `"To become an artist"` flow |
| `pending@example.com` | `user` | `pending` | Collector cabinet with `"Application under review"` state |
| `rejected@example.com` | `user` | `rejected` | Collector cabinet with `"Re-apply to become an artist"` state |
| `artist@example.com` | `artist` | `approved` | Full artist cabinet, `My Arts` tab, and `New Art` uploader |
| `admin@example.com` | `admin` | `null` | Auto-redirect to `/profile/admin` moderation for artworks and artist applications |

### Git Workflow & Roadmap

- **`develop`** — Default integration branch (`fix/*`, `refactor/*`, `feature/*`, and `chore/*` branches merge here via PRs with automated CI checks).
- **`main`** — Production release branch.
- **Next Milestone:** Switching `VITE_USE_MOCKS=false` for live backend integration and end-to-end QA.

---

<a id="українська"></a>

## Українська

Клієнтський вебзастосунок **Odd-Verve** — кураторського маркетплейсу сучасного мистецтва, що поєднує незалежних художників та колекціонерів.

- **Live Demo (Vercel):** [art-project-frontend-eight.vercel.app](https://art-project-frontend-eight.vercel.app)
- **Репозиторій фронтенду:** [odd-verve-team/art-project-frontend](https://github.com/odd-verve-team/art-project-frontend)
- **Репозиторій бекенду:** [odd-verve-team/odd-verve-backend](https://github.com/odd-verve-team/odd-verve-backend)
- **Архітектура та нотатки розробника:** [`DEV_NOTES.md`](./DEV_NOTES.md)

### Стек технологій

- **Основа:** React 19, TypeScript 6, Vite 8
- **Стилізація та анімації:** Tailwind CSS 4 (Mobile-First + пропорційне `vw`-масштабування), Framer Motion
- **Глобальний стан:** Zustand 5 (збереження сесії та синхронізація сторів)
- **Маршрутизація:** React Router DOM 7 (вкладені лейаути, рольові гарди та `RouteErrorBoundary`)
- **Форми та медіа:** React Hook Form, React Image Crop (`multipart/form-data` завантаження)
- **Мережа та моки:** Axios (інтерцептор 401 із чергою запитів), Mock Service Worker (MSW 3)
- **Якість та CI:** Vitest, ESLint, GitHub Actions (`.github/workflows/ci.yml`)

### Основні можливості

- **Masonry-каталог:** Динамічна сітка на 2/3 колонки з балансуванням за пропорціями картин, серверною фільтрацією, сортуванням та пагінацією `"See More"`.
- **Пошук із Debounce:** Миттєві підказки у випадаючому списку та синхронне оновлення сітки через `/artworks/search/`.
- **Сторінки картини та художника:** Деталі роботи, обробка статусу `sold`, запит на купівлю (`buy-artwork`) із read-only прев'ю контактів профілю, рекомендації за категорією та публічне портфоліо автора.
- **OTP-автентифікація:** Вхід без пароля за кодом із пошти (`/users/code/` → `/users/authenticate/`), оновлення стану ролі/ліміту через `/users/me/`, міграція збереженої сесії та автоматичне оновлення JWT через чергу запитів при `401 Unauthorized` (без примусового редіректу з публічних сторінок).
- **Рольовий кабінет (`/profile`):**
  - **Колекціонери (`user`):** Редагування профілю й адреси, селектор коду країни у форматі E.164, завантаження аватара (`FormData`), оптимістичні лайки з відкатом, видалення сповіщень (`DELETE /notifications/{id}/`), жива форма `Contact Us` (`POST /notifications/contact/`) та валідована подача заявки художника (`pending` / `approved` / `rejected`).
  - **Художники (`artist`):** Налаштування портфоліо й соцмереж, конфігурований ліміт 5 активних робіт (`pending` + `approved`, редагується в Django Admin), кнопка `Mark as sold` (`approved` → `sold`), inline-видалення робіт у будь-якому статусі та завантаження нових картин із адаптивним кадруванням і валідацією меж.
  - **Адміністратори (`admin`):** Ізольована панель модерації `/profile/admin` із миттєвою фільтрацією/сортуванням у пам'яті, кнопкою ручного оновлення та живими лічильниками.

### Швидкий старт

```bash
git clone https://github.com/odd-verve-team/art-project-frontend.git
cd art-project-frontend
git switch develop
npm install
cp .env.example .env
npm run dev
```

**Змінні оточення (`.env`):**

- `VITE_API_BASE_URL` *(обов'язкова)* — Базовий URL Django REST API (напр., `http://localhost:8000`).
- `VITE_USE_MOCKS` *(опціональна)* — Значення `'true'` вмикає перехоплення запитів через браузерні MSW-моки; для роботи з живим бекендом встановіть `'false'` або не задавайте.

**Команди:** `npm run dev` (локальний сервер) · `npm run lint` (ESLint) · `npm run test` (юніт-тести Vitest) · `npm run build` (`tsc -b` + продакшн-збірка) · `npm run preview` (перегляд збірки).

### Автономний демо-режим та QA (MSW)

За умови `VITE_USE_MOCKS=true` у `.env`, **MSW** перехоплює всі запити в браузері (як локально, так і на прев'ю-деплоях Vercel) із реалістичною затримкою та збереженням змін у пам'яті.

Для перевірки ролей на `/login` введіть email із відповідним префіксом та **будь-який 6-значний код** (крім `000000`, що симулює помилку):

| Приклад Email | Роль | Статус заявки | Доступний функціонал |
| :--- | :--- | :--- | :--- |
| `user@example.com` | `user` | `null` | Кабінет покупця + подача заявки `"To become an artist"` |
| `pending@example.com` | `user` | `pending` | Кабінет покупця зі статусом `"Application under review"` |
| `rejected@example.com` | `user` | `rejected` | Кабінет покупця з кнопкою повторної подачі заявки |
| `artist@example.com` | `artist` | `approved` | Повний кабінет художника, вкладка `My Arts` та завантаження робіт |
| `admin@example.com` | `admin` | `null` | Автоматичний вхід у `/profile/admin` — модерація картин і заявок художників |

### Git Flow та подальші плани

- **`develop`** — Основна гілка розробки (сюди вливаються `fix/*`, `refactor/*`, `feature/*` та `chore/*` через PR із автоматичною перевіркою в CI).
- **`main`** — Стабільна релізна гілка.
- **Наступний етап:** Перемикання `VITE_USE_MOCKS=false` для інтеграції з живим бекендом та наскрізного QA.
