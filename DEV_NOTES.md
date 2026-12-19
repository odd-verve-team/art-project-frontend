# Developer Notes & Architecture Guide

[English](#english) | [Українська](#українська)

---

<a id="english"></a>

## English

### 1. Project Directory Structure

- **`src/assets/`** — Static `.webp` images and `.svg` icons.
- **`src/components/ui/`** — Stateless UI primitives (`Loader`, `ErrorMessage`, `Drawer`, `BackButton`, `OtpInput`, `Logo`, `HeroFrame`, `HeroLogo`) driven strictly by `props`.
- **`src/components/features/`** — Domain components grouped by feature (`Admin`, `Artworks`, `ArtworkDetails`, `ArtistProfile`, `Gallery`, `HeroSlider`, `Profile` including `PhoneInputWithCode`, `Search`).
- **`src/components/layout/`** — Layout wrappers, guards, and error boundary (`MainLayout`, `ProfileLayout`, `ProtectedRoute`, `RouteErrorBoundary`, `Header`, `Footer`).
- **`src/components/modals/`** — Global modal manager (`GlobalModal`) and `ContactUsForm`.
- **`src/constants/`** — Single Source of Truth for domain configs, filter limits/options, navigation links, moderation options, strictly typed profile field schemas & dial codes, and static slides (`common.ts`, `gallery.ts`, `moderation.ts`, `navigation.ts`, `profile.ts`, `home.ts`).
- **`src/hooks/`** — Custom React hooks (`useDebounce.ts`, `useGalleryFetch.ts`).
- **`src/mocks/`** — MSW worker setup (`browser.ts`), route handlers (`handlers/`), shared error simulation (`utils/mockError.ts`), and in-memory seed data (`data/`).
- **`src/pages/`** — Route-level page components registered in `src/router.tsx`.
- **`src/services/`** — Axios client, interceptors, and API service modules (`api.ts`).
- **`src/store/`** — Zustand stores (`useAuthStore`, `useProfileStore`, `useArtworkStore`, `useFavoritesStore`, `useNotificationsStore`, `useModerationStore`, `useAppStore`), `sessionSync.ts`, and store unit tests (`__tests__/`).
- **`src/types/`** — Shared TypeScript contracts (`artwork.ts`, `artist.ts`, `user.ts`, `auth.ts`, `gallery.ts`, `moderation.ts`, `notifications.ts`).
- **`src/utils/`** — Helpers (`apiErrors.ts`, `tokenQueue.ts`, `galleryFilters.ts`, `getArtworkStatusMeta.ts`, `getModerationStatusMeta.ts`, `getFullName.ts`, `formatDate.ts`, `formatEuroPrice.ts`, `phone.ts`, `handleAvatarError.ts`, `cn.ts`, `ScrollToTop.tsx`) and Vitest unit tests (`__tests__/`).

### 2. Constants & Styling Convention

- **Centralized Configs (`src/constants/`):** All filter options, limits, navigation links, and form field schemas live in `src/constants/`. Cross-feature constant imports are prohibited.
- **Co-located Tailwind Styles:** Component-specific class strings (`INPUT_GROUP`, `TAB_LINK_BASE`) stay inside a `#region Constants & Styles` block at the top of their `.tsx` file to keep styling encapsulated.
- **Layout Scaling Guardrail:** Explicit `px` values and `min(Xvw, Ypx)` fluid scaling are standardized across the codebase.

### 3. Routing, Error Boundaries & Role-Based Access Control (`src/router.tsx`)

- **Error Boundary (`RouteErrorBoundary`):** Attached via `errorElement` on root route groups (`/login`, `/`, fallback `*`) and renders Odd-Verve's `ErrorMessage` primitive with retry/home actions.
- **Public Routes:** `/` (`HomePage`), `/gallery` (`GalleryPage`), `/gallery/:id` (`ArtworkPage` — hides purchase CTA/form when `status === 'sold'`), `/artists/:id` (`ArtistProfilePage`), `/search` (`SearchPage`), and `/login` (`LoginPage`).
- **Protected Cabinet (`/profile` — roles: `user`, `artist`, `admin`):**
  - `/profile` → role-aware redirect (`ProfileIndexRedirect`): `admin` lands on `/profile/admin`; `user` and `artist` land on `/profile/settings`.
  - `/profile/settings` *(roles: `user`, `artist`)* — Personal info, E.164 phone selector (`PhoneInputWithCode`), address, avatar upload (`FormData`), `isDirty` save gating, and validated artist application (`To become an artist` / `Application under review` / `Re-apply`). Renders artist bio/style/statement/categories/socials when `role === 'artist'`.
  - `/profile/favorites` *(roles: `user`, `artist`)* — Saved favorite artworks grid.
  - `/profile/notifications` *(roles: `user`, `artist`)* — Order inquiries and moderation notifications with optimistic delete (`DELETE /notifications/{id}/`).
  - `/profile/arts` *(only `artist`)* — Uploaded artworks with status badges (`approved`, `pending`, `sold`, `rejected`), active slot counter (`arts X / Y` against `user?.artworks_limit ?? profile?.artworks_limit ?? 5`), `Mark as sold`, and inline `Delete` with cache sync.
  - `/profile/arts/new` *(only `artist`)* — Multipart artwork upload form with viewport-constrained image cropper, slot-limit route guard, redirect to `/profile/arts` on success, and strict numeric bounds (`price` capped at `75 000 €`).
  - `/profile/admin` *(only `admin`)* — Admin moderation workspace (`AdminModeration`) integrated inside `ProfileLayout` with in-memory filtering/sorting and a manual `Refresh` action. Admins see only the `Admin` tab in `ProfileNavigation` (with mobile logout preserved) and cannot access collector/artist tabs.
- **Legacy Alias (`/admin`):** Redirects to `/profile/admin`. `ProtectedRoute` computes role-aware fallback redirects when `redirectTo` is omitted to prevent redirect loops.
- **Fallback Route (`*`):** Renders `NotFoundPage` inside `MainLayout` (`hideFooter`) with a dark `Header` and no `PreFooter`/`Footer`.

### 4. API Layer, Token Refresh Queue & Session Sync

- **`FormData` Handling (`api.ts`):** Request interceptor strips `application/json` when `config.data instanceof FormData` so the browser sets the multipart boundary.
- **401 Refresh Queue & Cold-Start Resilience (`api.ts`, `tokenQueue.ts`, `Loader.tsx`):** `axios` uses a `65s` timeout for Render free-tier wake-ups, fires a silent `GET /health/` ping on bootstrap in live mode, and shows a delayed wake-up hint after `5s`. Concurrent `401` responses wait in an in-memory queue while a single `POST /users/refresh/` executes; if refresh fails, auth tokens clear and public `GET` requests retry once without `Authorization` instead of forcing a redirect to `/login`.
- **Session Sync & Storage Migration (`useAuthStore.ts`, `sessionSync.ts`):** Persisted auth state uses `version: 2` with `migrateAuthState` (clearing legacy `mock-*` tokens and non-numeric IDs). On bootstrap (and when entering `/profile` with `application_status === 'pending'`), `syncCurrentUser()` calls `GET /users/me/` to hydrate live `role`, `application_status`, and `artworks_limit` (defaulting to `5`). `useFavoritesStore` tracks `hasLoaded` to avoid redundant tab fetches.
- **API Error Visibility:** `ProfileLayout`, `GalleryPage`, `ArtworkPage`, `ArtistProfilePage`, `SearchPage`, `FeaturedArtworks`, `ProfileFavorites`, and `ProfileNotifications` all surface normalized API errors via `ErrorMessage` with retry controls instead of silently rendering empty states or crashing.

### 5. Gallery Data Flow, Search, Purchase Inquiry & Optimistic Favorites

- **Gallery (`useArtworkStore` + `useGalleryFetch`):** Holds separated loading/error slices (`isGalleryLoading`/`galleryError`, `isFeaturedLoading`/`featuredError`, `isDetailLoading`/`detailError`), active `filters`, and `sort`. `formatGalleryParams` serializes filter arrays into query strings. `useGalleryFetch` caches loaded items across route transitions and appends pages via `"See More"`; `fetchArtworkById` always resolves full `ArtworkDetail` with author metadata.
- **Masonry Grid (`ArtworkGrid`):** Balances 2 columns (`< 1024px`) or 3 columns (`>= 1024px`) by cumulative aspect ratio (`image_height / image_width`) while preserving server sort order. Hover overlays on `ArtworkCard` stay hidden and non-interactive (`pointer-events-none`) on touch/mobile viewports so taps navigate directly to `/gallery/:id`.
- **Purchase Inquiry (`ArtworkOrderForm`):** Displays a read-only preview of the buyer's profile contacts from `useProfileStore` (with a link to `/profile/settings`), provides an optional `message` note field for authenticated buyers, and submits `{ artwork: id, message?: string }` to `POST /notifications/buy-artwork/`.
- **Debounced Search (`SearchPage`):** Uses `useDebounce(trimmedQuery, 300)` against `GET /artworks/search/?text=&limit=24`. Tracks `isSearchPending` (`isSearching || trimmedQuery !== debouncedQuery`) to prevent empty-state flashes, caps the `SearchBar` dropdown to 4 items while rendering up to 24 results in the grid, and falls back to `galleryArtworks` when cleared.
- **Optimistic Favorites (`useFavoritesStore`):** Toggles `favoriteArtworkIds: Set<number>` immediately in UI and rolls back if `POST/DELETE /favorites/` fails.

### 6. Responsive Design, Accessibility & Animations

- **Breakpoints:** Mobile-first (`393px` ref) → `md:` (`768px`) → `lg:` (`1024px–1440px`) → `xl:` (`1280px`). Global padding uses `.px-global` and `.pt-header` CSS variables.
- **Fluid Scaling:** Editorial layouts (`ArtworkPage`, `ArtistProfilePage`, `AdminModeration`) scale proportionally between `1024px` and `1440px` using `(px / 1440) * 100 = vw` capped with `min()`, e.g. `lg:h-[min(52.08vw,750px)]`.
- **Hero Animations & Reduced Motion:** First visit plays a cascading reveal (`HeroLogo` → `HeroFrame` → `HeroSlider`) tracked in `useAppStore`; return visits morph the header `Logo` into `HeroLogo` via Framer Motion shared layout. `HeroSlider`, `ArtworkOrderForm`, and `ProfileNotifications` respect `prefers-reduced-motion` via `useReducedMotion()`.

### 7. MSW Mocking & Automated Testing (`Vitest` + CI)

- Enabled via `VITE_USE_MOCKS=true` in `src/main.tsx`. See `README.md` for test login email prefixes.
- `src/mocks/data/artistsData.ts` provides full profiles for all 6 catalog artists (`id: 10..15`).
- `src/mocks/data/moderationData.ts` and `src/mocks/handlers/moderation.ts` seed artwork and artist queues with live in-memory catalog sync: approving an artwork inserts it into `MOCK_ARTWORKS` (`/gallery`), and approving an artist registers their profile in `MOCK_ARTISTS_DETAILS` (`/artists/:id`). Append `?mock_error=400` or `?mock_error=500` to simulate API error states across artworks, artists, favorites, notifications, and moderation endpoints via `src/mocks/utils/mockError.ts`.
- **Unit Tests & CI:** `npm run test` executes Vitest suites covering `formatGalleryParams`, status metadata mappers, `normalizeApiError`, E.164 phone helpers, and isolated `useArtworkStore` flows. `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm run test`, and `npm run build` on PRs and pushes to `develop` and `main`.

### 8. Backend API Contracts (Handoff Notes)

#### A. Profile Update & Avatar Upload (`PATCH /users/profile/` & `PATCH /artists/profile/`)

- **When a new avatar image is selected:** Frontend sends `multipart/form-data` (`FormData`):
  - `avatar_url`: `File` binary (uploaded to Cloudinary on the backend, storing the URL in `avatar_url`).
  - Scalar fields: `first_name`, `last_name`, `phone_number` (clean E.164 string, max 15 chars, no spaces), and for artists/applicants `bio`, `style`, `statement`.
  - Nested objects & arrays serialized via `JSON.stringify(...)`: `address` (`{ country, city, postal_code }`), and for artists/applicants `art_categories` (`string[]`) and `social_media` (`{ instagram, twitter, telegram, facebook }`).
- **When no new avatar image is selected:** Frontend sends standard `application/json` `PATCH` omitting `avatar_url`.
- **`become-artist` submission:** Frontend validates mandatory profile/artist fields (`first_name`, `last_name`, `address.*`, `bio`, `statement`, `style`, and `>= 1` category), saves the profile via `PATCH` first, and only then triggers `POST /notifications/become-artist/`.

#### B. Proposed Admin Moderation API Contract

Frontend `moderationApi` (`src/services/api.ts`) uses the `/moderation/` prefix to avoid colliding with Django's built-in `/admin/`. All endpoints require `role === 'admin'` (`403 Forbidden` for other roles) and use `snake_case`.

- **List Endpoints:**
  - `GET /moderation/artworks/`
  - `GET /moderation/artist-applications/`
  - **Query params:** `status` (`pending` | `approved` | `rejected`, omit for all), `sort` (`date_desc` | `date_asc`), `page`, `limit`.
  - **Response:** `{ data: Artwork[] | ArtistApplication[], meta: PaginationMeta, counts?: { all, pending, approved, rejected } }`. Returning `counts` keeps all status pill badges accurate under server filtering (frontend falls back to local counting if omitted).
- **Decision Endpoints (final, no re-moderation — return `409 Conflict` if not `pending`):**
  - `PATCH /moderation/artworks/{id}/` → body `{ "status": "approved" | "rejected" }`, returns `{ data: Artwork, counts? }`.
  - `PATCH /moderation/artist-applications/{id}/` → body `{ "status": "approved" | "rejected" }`, returns `{ data: ArtistApplication, counts? }`.
- **`ArtistApplication` Schema:** `id`, `first_name`, `last_name`, `email`, `phone_number`, `avatar_url`, `address` (`country`, `city`, `postal_code`), `bio`, `statement`, `style`, `art_categories`, `social_media` (`instagram`, `twitter`, `telegram`, `facebook`), `application_status`, `created_at`.
- **Expected Server Side-Effects:**
  - Approving an artwork sets `Artwork.status = APPROVED` (publishing it in `/artworks/`) and creates a record in `Notifications` for the author.
  - Approving an artist application sets `User.application_status = APPROVED`, upgrades `User.role` to `ARTIST`, exposes `/artists/{id}/`, and creates a `Notifications` entry.

---

<a id="українська"></a>

## Українська

### 1. Архітектура папок проєкту

- **`src/assets/`** — Статичні `.webp` зображення та `.svg` іконки.
- **`src/components/ui/`** — Універсальні UI-примітиви без бізнес-логіки (`Loader`, `ErrorMessage`, `Drawer`, `BackButton`, `OtpInput`, `Logo`, `HeroFrame`, `HeroLogo`), що працюють суто через `props`.
- **`src/components/features/`** — Предметні компоненти за модулями (`Admin`, `Artworks`, `ArtworkDetails`, `ArtistProfile`, `Gallery`, `HeroSlider`, `Profile` включно з `PhoneInputWithCode`, `Search`).
- **`src/components/layout/`** — Каркасні обгортки, гарди та Error Boundary (`MainLayout`, `ProfileLayout`, `ProtectedRoute`, `RouteErrorBoundary`, `Header`, `Footer`).
- **`src/components/modals/`** — Менеджер модальних вікон (`GlobalModal`) та форма `ContactUsForm`.
- **`src/constants/`** — Єдине джерело правди для бізнес-конфігурацій, лімітів/опцій фільтрів, модерації, навігації, суворо типізованих схем полів профілю й кодів країн та даних слайдера (`common.ts`, `gallery.ts`, `moderation.ts`, `navigation.ts`, `profile.ts`, `home.ts`).
- **`src/hooks/`** — Кастомні React-хуки (`useDebounce.ts`, `useGalleryFetch.ts`).
- **`src/mocks/`** — Налаштування MSW (`browser.ts`), перехоплювачі маршрутів (`handlers/`), спільна симуляція помилок (`utils/mockError.ts`) та in-memory фікстури (`data/`).
- **`src/pages/`** — Компоненти сторінок, підключені в `src/router.tsx`.
- **`src/services/`** — Клієнт Axios, інтерцептори та типізовані API-сервіси (`api.ts`).
- **`src/store/`** — Глобальні стори Zustand (`useAuthStore`, `useProfileStore`, `useArtworkStore`, `useFavoritesStore`, `useNotificationsStore`, `useModerationStore`, `useAppStore`), `sessionSync.ts` та юніт-тести сторів (`__tests__/`).
- **`src/types/`** — Спільні TypeScript-контракти (`artwork.ts`, `artist.ts`, `user.ts`, `auth.ts`, `gallery.ts`, `moderation.ts`, `notifications.ts`).
- **`src/utils/`** — Утиліти (`apiErrors.ts`, `tokenQueue.ts`, `galleryFilters.ts`, `getArtworkStatusMeta.ts`, `getModerationStatusMeta.ts`, `getFullName.ts`, `formatDate.ts`, `formatEuroPrice.ts`, `phone.ts`, `handleAvatarError.ts`, `cn.ts`, `ScrollToTop.tsx`) та юніт-тести Vitest (`__tests__/`).

### 2. Організація констант та стилів

- **Централізовані конфіги (`src/constants/`):** Усі опції фільтрів, ліміти, маршрути навігації та схеми полів форм знаходяться в `src/constants/`. Імпорт констант між різними фічами заборонений.
- **Локальні Tailwind-стилі:** Рядкові константи класів конкретного компонента (`INPUT_GROUP`, `TAB_LINK_BASE`) залишаються в блоці `#region Constants & Styles` на початку відповідного `.tsx` файлу.
- **Guardrail масштабування:** Явні `px`-значення та формула `min(Xvw, Ypx)` є стандартом верстки проєкту.

### 3. Маршрутизація, обробка помилок та рольовий доступ (`src/router.tsx`)

- **Error Boundary (`RouteErrorBoundary`):** Підключений через `errorElement` на кореневих маршрутах (`/login`, `/`, fallback `*`) та рендерить компонент `ErrorMessage` у стилістиці Odd-Verve із кнопками перезавантаження/повернення.
- **Публічні маршрути:** `/` (`HomePage`), `/gallery` (`GalleryPage`), `/gallery/:id` (`ArtworkPage` — приховує `[BUY]` і форму замовлення при `status === 'sold'`), `/artists/:id` (`ArtistProfilePage`), `/search` (`SearchPage`) та `/login` (`LoginPage`).
- **Захищений кабінет (`/profile` — ролі: `user`, `artist`, `admin`):**
  - `/profile` → рольовий редірект (`ProfileIndexRedirect`): `admin` потрапляє на `/profile/admin`, а `user` та `artist` — на `/profile/settings`.
  - `/profile/settings` *(ролі: `user`, `artist`)* — Особисті дані, селектор коду країни E.164 (`PhoneInputWithCode`), адреса, завантаження аватара (`FormData`), блокування `"Save"` за `!isDirty || isSaved` та валідована подача заявки художника (`To become an artist` / `Application under review` / `Re-apply`). Для ролі `artist` відкриває поля `bio`, `style`, `statement`, категорії та соцмережі.
  - `/profile/favorites` *(ролі: `user`, `artist`)* — Сітка збережених улюблених картин.
  - `/profile/notifications` *(ролі: `user`, `artist`)* — Сповіщення про замовлення та модерацію з оптимістичним видаленням (`DELETE /notifications/{id}/`).
  - `/profile/arts` *(тільки `artist`)* — Власні картини зі статусами (`approved`, `pending`, `sold`, `rejected`), реальним лічильником слотів (`arts X / Y` відносно `user?.artworks_limit ?? profile?.artworks_limit ?? 5`), кнопкою `Mark as sold` та inline-видаленням із синхронізацією кешу.
  - `/profile/arts/new` *(тільки `artist`)* — Форма публікації нової картини з адаптивним кадруванням, захистом маршруту при досягненні ліміту, редіректом на `/profile/arts` після завантаження та суворими числовими межами (`price <= 75 000 €`).
  - `/profile/admin` *(тільки `admin`)* — Панель модерації (`AdminModeration`) всередині `ProfileLayout` із фільтрацією/сортуванням у пам'яті та кнопкою ручного оновлення `Refresh`. Адмін бачить у `ProfileNavigation` лише вкладку `Admin` (зі збереженням мобільного виходу) і не має доступу до вкладок покупця/художника.
- **Аліас (`/admin`):** Редіректить на `/profile/admin`. `ProtectedRoute` обчислює дефолтний маршрут редіректу динамічно за роллю, щоб уникнути циклів перенаправлень.
- **Fallback-маршрут (`*`):** Рендерить `NotFoundPage` у `MainLayout` (`hideFooter`) із темним `Header` без блоків `PreFooter`/`Footer`.

### 4. Мережевий шар, черга оновлення токенів та синхронізація сесії

- **Підтримка `FormData` (`api.ts`):** Request-інтерцептор прибирає `application/json` для `FormData`, дозволяючи браузеру виставити multipart boundary.
- **Черга 401 і стійкість до cold start (`api.ts`, `tokenQueue.ts`, `Loader.tsx`):** `axios` має таймаут `65s` під пробудження Render free tier, виконує фоновий `GET /health/` пінг при старті в live-режимі та показує підказку в `Loader` через `5s`. Паралельні `401` стають у чергу під один `POST /users/refresh/`; при невдалому refresh токени очищаються, а публічні `GET` повторюються без `Authorization` замість примусового редіректу на `/login`.
- **Синхронізація сторів і міграція (`useAuthStore.ts`, `sessionSync.ts`):** Збережена сесія використовує `version: 2` з `migrateAuthState` (очищення старих `mock-*` токенів і нечислових ID). При старті (і при вході в `/profile` зі статусом `pending`) `syncCurrentUser()` викликає `GET /users/me/` для оновлення `role`, `application_status` і `artworks_limit` (дефолт `5`). `useFavoritesStore` відстежує `hasLoaded`, щоб уникати зайвих запитів при перемиканні вкладок.
- **Видимість помилок API:** `ProfileLayout`, `GalleryPage`, `ArtworkPage`, `ArtistProfilePage`, `SearchPage`, `FeaturedArtworks`, `ProfileFavorites` та `ProfileNotifications` відображають нормалізовані помилки через `ErrorMessage` із кнопкою повторної спроби замість порожніх станів або падінь.

### 5. Логіка галереї, пошуку, запиту на купівлю та оптимістичних лайків

- **Галерея (`useArtworkStore` + `useGalleryFetch`):** Розділені прапорці завантаження/помилок (`isGalleryLoading`/`galleryError`, `isFeaturedLoading`/`featuredError`, `isDetailLoading`/`detailError`), активні `filters` та `sort`. `formatGalleryParams` формує query-параметри; `useGalleryFetch` кешує завантажені роботи між переходами та довантажує сторінки кнопкою `"See More"`; `fetchArtworkById` завжди підвантажує повний `ArtworkDetail`.
- **Masonry-сітка (`ArtworkGrid`):** Балансує 2 колонки (`< 1024px`) або 3 колонки (`>= 1024px`) за сумою пропорцій (`image_height / image_width`), не змінюючи порядок сортування від сервера. На мобільних і touch-екранах hover-оверлей `ArtworkCard` залишається неактивним (`pointer-events-none`), щоб тап по картці завжди відкривав `/gallery/:id`.
- **Запит на купівлю (`ArtworkOrderForm`):** Показує read-only прев'ю контактів профілю з `useProfileStore` (із посиланням на `/profile/settings`), надає необов'язкове поле `message` для авторизованих покупців та надсилає `{ artwork: id, message?: string }` на `POST /notifications/buy-artwork/`.
- **Пошук (`SearchPage`):** Використовує `useDebounce(trimmedQuery, 300)` для `GET /artworks/search/?text=&limit=24`. Прапорець `isSearchPending` (`isSearching || trimmedQuery !== debouncedQuery`) блокує миготіння порожнього стану, випадаючий список `SearchBar` обмежено 4 пунктами, а сітка `ArtworkGrid` показує до 24 результатів; очищення інпуту миттєво повертає `galleryArtworks`.
- **Оптимістичні лайки (`useFavoritesStore`):** Миттєво оновлює `favoriteArtworkIds: Set<number>` в UI та автоматично відкочує зміни при помилці `POST/DELETE /favorites/`.

### 6. Адаптивний дизайн, доступність та анімації

- **Брейкпоінти:** Mobile-first (`393px`) → `md:` (`768px`) → `lg:` (`1024px–1440px`) → `xl:` (`1280px`). Глобальні відступи задаються через `.px-global` та `.pt-header`.
- **Fluid Scaling:** Складні сітки (`ArtworkPage`, `ArtistProfilePage`, `AdminModeration`) масштабуються між `1024px` та `1440px` за формулою `(Xpx / 1440) * 100 = Yvw` з обмежувачем `min()`, наприклад `lg:h-[min(52.08vw,750px)]`.
- **Анімації Hero та Reduced Motion:** Перший візит запускає каскад (`HeroLogo` → `HeroFrame` → `HeroSlider`) через `useAppStore`; повторні переходи трансформують `Logo` з хедера у `HeroLogo` через shared layout (`framer-motion`). `HeroSlider`, `ArtworkOrderForm` та `ProfileNotifications` підтримують `prefers-reduced-motion` через `useReducedMotion()`.

### 7. Робота з MSW-моками та тестування (`Vitest` + CI)

- Вмикається через `VITE_USE_MOCKS=true` у `src/main.tsx`. Тестові email-префікси для входу наведені в `README.md`.
- У `src/mocks/data/artistsData.ts` описані всі 6 художників каталогу (`id: 10..15`).
- `src/mocks/data/moderationData.ts` та `src/mocks/handlers/moderation.ts` імітують черги модерації з живою синхронізацією: схвалення картини додає її в `MOCK_ARTWORKS` (`/gallery`), а схвалення заявки художника реєструє профіль у `MOCK_ARTISTS_DETAILS` (`/artists/:id`). Параметр `?mock_error=400` або `?mock_error=500` симулює помилки сервера через `src/mocks/utils/mockError.ts` для всіх доменних хендлерів.
- **Юніт-тести та CI:** `npm run test` запускає набір тестів Vitest для `formatGalleryParams`, маперів статусів, `normalizeApiError`, утиліт E.164 та ізольованих потоків `useArtworkStore`. Workflow `.github/workflows/ci.yml` автоматично виконує `npm ci`, `npm run lint`, `npm run test` і `npm run build` на кожен PR та push у `develop` / `main`.

### 8. API-контракти для інтеграції з бекендом

#### А. Оновлення профілю та завантаження аватара (`PATCH /users/profile/` та `PATCH /artists/profile/`)

- **Коли обрано новий файл аватара:** Фронтенд надсилає `multipart/form-data` (`FormData`):
  - `avatar_url`: бінарний `File` (сервер завантажує його у Cloudinary та зберігає URL у полі `avatar_url`).
  - Скалярні поля: `first_name`, `last_name`, `phone_number` (чистий E.164 без пробілів, макс. 15 символів), а для художників/заявників також `bio`, `style`, `statement`.
  - Вкладені об'єкти та масиви серіалізовані через `JSON.stringify(...)`: `address` (`{ country, city, postal_code }`), а для художників/заявників — `art_categories` (`string[]`) і `social_media` (`{ instagram, twitter, telegram, facebook }`).
- **Коли новий аватар не обрано:** Фронтенд надсилає стандартний `application/json` `PATCH` без поля `avatar_url`.
- **Подача заявки `become-artist`:** Фронтенд валідує обов'язкові поля профілю та анкети (`first_name`, `last_name`, `address.*`, `bio`, `statement`, `style`, `>= 1` категорії), спершу зберігає профіль через `PATCH`, і лише після успіху викликає `POST /notifications/become-artist/`.

#### Б. Пропонований API-контракт модерації

Фронтенд-сервіс `moderationApi` (`src/services/api.ts`) використовує префікс `/moderation/`, щоб не конфліктувати із системним Django `/admin/`. Усі ендпоінти доступні лише для `role === 'admin'` (`403 Forbidden` для інших ролей) і використовують `snake_case`.

- **Ендпоінти списків:**
  - `GET /moderation/artworks/`
  - `GET /moderation/artist-applications/`
  - **Query-параметри:** `status` (`pending` | `approved` | `rejected`, без параметра — усі), `sort` (`date_desc` | `date_asc`), `page`, `limit`.
  - **Відповідь:** `{ data: Artwork[] | ArtistApplication[], meta: PaginationMeta, counts?: { all, pending, approved, rejected } }`. Поле `counts` дозволяє тримати точні лічильники на всіх кнопках статусів при серверній фільтрації (за його відсутності фронтенд має локальний фолбек).
- **Ендпоінти рішення (фінальне, без перезапису — `409 Conflict`, якщо статус не `pending`):**
  - `PATCH /moderation/artworks/{id}/` → тіло `{ "status": "approved" | "rejected" }`, повертає `{ data: Artwork, counts? }`.
  - `PATCH /moderation/artist-applications/{id}/` → тіло `{ "status": "approved" | "rejected" }`, повертає `{ data: ArtistApplication, counts? }`.
- **Схема `ArtistApplication`:** `id`, `first_name`, `last_name`, `email`, `phone_number`, `avatar_url`, `address` (`country`, `city`, `postal_code`), `bio`, `statement`, `style`, `art_categories`, `social_media` (`instagram`, `twitter`, `telegram`, `facebook`), `application_status`, `created_at`.
- **Очікувана бізнес-логіка сервера:**
  - Схвалення картини змінює `Artwork.status` на `APPROVED` (публікація в `/artworks/`) та створює запис у `Notifications` для автора.
  - Схвалення анкети художника змінює `User.application_status` на `APPROVED`, підвищує `User.role` до `ARTIST`, відкриває `/artists/{id}/` та створює запис у `Notifications`.
