# Developer Notes & Architecture Guide

[English](#english) | [Українська](#українська)

---

<a id="english"></a>

## English

### 1. Project Directory Structure

- **`src/assets/`** — Static `.webp` images and `.svg` icons.
- **`src/components/ui/`** — Stateless UI primitives (`Loader`, `Drawer`, `BackButton`, `OtpInput`, `Logo`, `HeroFrame`, `HeroLogo`) driven strictly by `props`.
- **`src/components/features/`** — Domain components grouped by feature (`Admin`, `Artworks`, `ArtworkDetails`, `ArtistProfile`, `Gallery`, `HeroSlider`, `Profile`, `Search`).
- **`src/components/layout/`** — Layout wrappers and navigation (`MainLayout`, `ProfileLayout`, `ProtectedRoute`, `Header`, `Footer`).
- **`src/components/modals/`** — Global modal manager (`GlobalModal`) and `ContactUsForm`.
- **`src/constants/`** — Single Source of Truth for domain configs, filter limits/options, navigation links, moderation options, profile field schemas, and static slides (`common.ts`, `gallery.ts`, `moderation.ts`, `navigation.ts`, `profile.ts`, `home.ts`).
- **`src/hooks/`** — Custom React hooks (`useDebounce.ts`).
- **`src/mocks/`** — MSW worker setup (`browser.ts`), route handlers (`handlers/`), and in-memory seed data (`data/`).
- **`src/pages/`** — Route-level page components registered in `src/router.tsx`.
- **`src/services/`** — Axios client, interceptors, and API service modules (`api.ts`).
- **`src/store/`** — Zustand stores (`useAuthStore`, `useProfileStore`, `useArtworkStore`, `useFavoritesStore`, `useNotificationsStore`, `useModerationStore`, `useAppStore`) and `sessionSync.ts`.
- **`src/types/`** — Shared TypeScript contracts (`artwork.ts`, `artist.ts`, `user.ts`, `auth.ts`, `gallery.ts`, `moderation.ts`, `notifications.ts`).
- **`src/utils/`** — Helpers (`apiErrors.ts`, `tokenQueue.ts`, `galleryFilters.ts`, `getArtworkStatusMeta.ts`, `getModerationStatusMeta.ts`, `getFullName.ts`, `formatDate.ts`, `formatEuroPrice.ts`, `cn.ts`, `ScrollToTop.tsx`).

### 2. Constants & Styling Convention

- **Centralized Configs (`src/constants/`):** All filter options, limits, navigation links, and form field schemas live in `src/constants/`. Cross-feature constant imports are prohibited.
- **Co-located Tailwind Styles:** Component-specific class strings (`INPUT_GROUP`, `TAB_LINK_BASE`) stay at the top of their `.tsx` file to keep styling encapsulated.

### 3. Routing & Role-Based Access Control (`src/router.tsx`)

- **Public Routes:** `/` (`HomePage`), `/gallery` (`GalleryPage`), `/gallery/:id` (`ArtworkPage`), `/artists/:id` (`ArtistProfilePage`), `/search` (`SearchPage`), and `/login` (`LoginPage`).
- **Protected Cabinet (`/profile` — roles: `user`, `artist`, `admin`):**
  - `/profile` → role-aware redirect (`ProfileIndexRedirect`): `admin` lands on `/profile/admin`; `user` and `artist` land on `/profile/settings`.
  - `/profile/settings` *(roles: `user`, `artist`)* — Personal info, address, avatar upload (`FormData`), and artist application (`To become an artist` / `Application under review` / `Re-apply`). Renders artist bio/style/statement/socials when `role === 'artist'`.
  - `/profile/favorites` *(roles: `user`, `artist`)* — Saved favorite artworks grid.
  - `/profile/notifications` *(roles: `user`, `artist`)* — Order inquiries and moderation notifications.
  - `/profile/arts` *(only `artist`)* — Uploaded artworks with status badges (`approved`, `pending`, `sold`, `rejected`).
  - `/profile/arts/new` *(only `artist`)* — Multipart artwork upload form with image cropper.
  - `/profile/admin` *(only `admin`)* — Admin moderation workspace (`AdminModeration`) integrated inside `ProfileLayout`. Admins see only the `Admin` tab in `ProfileNavigation` (with mobile logout preserved) and cannot access collector/artist tabs.
- **Legacy Alias (`/admin`):** Redirects to `/profile/admin`. `ProtectedRoute` computes role-aware fallback redirects when `redirectTo` is omitted to prevent redirect loops.
- **Fallback Route (`*`):** Renders `NotFoundPage` inside `MainLayout` (`hideFooter`) with a dark `Header` and no `PreFooter`/`Footer`.

### 4. API Layer, Token Refresh Queue & Session Sync

- **`FormData` Handling (`api.ts`):** Request interceptor strips `application/json` when `config.data instanceof FormData` so the browser sets the multipart boundary.
- **401 Refresh Queue (`tokenQueue.ts`):** Concurrent `401` responses wait in an in-memory queue while a single `POST /users/refresh/` executes, then replay with the new token (or clear session and redirect to `/login` on failure).
- **Session Sync (`sessionSync.ts`):** Subscribes to `useAuthStore` at bootstrap. Hydrates `useProfileStore` (`/artists/profile/` or `/users/profile/` by role) and `useFavoritesStore` (skipped for `admin`) on login; resets all user stores including `useModerationStore` on logout.

### 5. Gallery Data Flow, Search & Optimistic Favorites

- **Gallery (`useArtworkStore`):** Holds active `filters` and `sort`. `formatGalleryParams` serializes filter arrays into query strings. `GalleryPage` caches loaded items across route transitions using refs and appends pages via `"See More"`.
- **Masonry Grid (`ArtworkGrid`):** Balances 2 columns (`< 1024px`) or 3 columns (`>= 1024px`) by cumulative aspect ratio (`image_height / image_width`) while preserving server sort order.
- **Debounced Search (`SearchPage`):** Uses `useDebounce(trimmedQuery, 300)` against `GET /artworks/search/?text=`. Tracks `isSearchPending` (`isSearching || trimmedQuery !== debouncedQuery`) to prevent empty-state flashes and falls back to `galleryArtworks` when cleared.
- **Optimistic Favorites (`useFavoritesStore`):** Toggles `favoriteArtworkIds: Set<number>` immediately in UI and rolls back if `POST/DELETE /favorites/` fails.

### 6. Responsive Design & Animations

- **Breakpoints:** Mobile-first (`393px` ref) → `md:` (`768px`) → `lg:` (`1024px–1440px` ref) → `xl:` (`1280px`). Global padding uses `.px-global` and `.pt-header` CSS variables.
- **Fluid Scaling:** Editorial layouts (`ArtworkPage`, `ArtistProfilePage`, `AdminModeration`) scale proportionally between `1024px` and `1440px` using `(px / 1440) * 100 = vw` capped with `min()`, e.g. `lg:h-[min(52.08vw,750px)]`.
- **Hero Animations:** First visit plays a cascading reveal (`HeroLogo` → `HeroFrame` → `HeroSlider`) tracked in `useAppStore`; return visits morph the header `Logo` into `HeroLogo` via Framer Motion shared layout.

### 7. MSW Mocking Notes

- Enabled via `VITE_USE_MOCKS=true` in `src/main.tsx`. See `README.md` for test login email prefixes.
- `src/mocks/data/artistsData.ts` provides full profiles for all 6 catalog artists (`id: 10..15`).
- `src/mocks/data/moderationData.ts` and `src/mocks/handlers/moderation.ts` seed artwork and artist queues with live in-memory catalog sync: approving an artwork inserts it into `MOCK_ARTWORKS` (`/gallery`), and approving an artist registers their profile in `MOCK_ARTISTS_DETAILS` (`/artists/:id`). Append `?mock_error=500` to `/notifications/` or `/profile/admin` to test error states.

### 8. Proposed Admin Moderation API Contract (Backend Handoff)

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
- **`src/components/ui/`** — Універсальні UI-примітиви без бізнес-логіки (`Loader`, `Drawer`, `BackButton`, `OtpInput`, `Logo`, `HeroFrame`, `HeroLogo`), що працюють суто через `props`.
- **`src/components/features/`** — Предметні компоненти за модулями (`Admin`, `Artworks`, `ArtworkDetails`, `ArtistProfile`, `Gallery`, `HeroSlider`, `Profile`, `Search`).
- **`src/components/layout/`** — Каркасні обгортки та навігація (`MainLayout`, `ProfileLayout`, `ProtectedRoute`, `Header`, `Footer`).
- **`src/components/modals/`** — Менеджер модальних вікон (`GlobalModal`) та форма `ContactUsForm`.
- **`src/constants/`** — Єдине джерело правди для бізнес-конфігурацій, лімітів/опцій фільтрів, модерації, навігації, схем полів профілю та даних слайдера (`common.ts`, `gallery.ts`, `moderation.ts`, `navigation.ts`, `profile.ts`, `home.ts`).
- **`src/hooks/`** — Кастомні React-хуки (`useDebounce.ts`).
- **`src/mocks/`** — Налаштування MSW (`browser.ts`), перехоплювачі маршрутів (`handlers/`) та in-memory фікстури (`data/`).
- **`src/pages/`** — Компоненти сторінок, підключені в `src/router.tsx`.
- **`src/services/`** — Клієнт Axios, інтерцептори та типізовані API-сервіси (`api.ts`).
- **`src/store/`** — Глобальні стори Zustand (`useAuthStore`, `useProfileStore`, `useArtworkStore`, `useFavoritesStore`, `useNotificationsStore`, `useModerationStore`, `useAppStore`) та `sessionSync.ts`.
- **`src/types/`** — Спільні TypeScript-контракти (`artwork.ts`, `artist.ts`, `user.ts`, `auth.ts`, `gallery.ts`, `moderation.ts`, `notifications.ts`).
- **`src/utils/`** — Утиліти (`apiErrors.ts`, `tokenQueue.ts`, `galleryFilters.ts`, `getArtworkStatusMeta.ts`, `getModerationStatusMeta.ts`, `getFullName.ts`, `formatDate.ts`, `formatEuroPrice.ts`, `cn.ts`, `ScrollToTop.tsx`).

### 2. Організація констант та стилів

- **Централізовані конфіги (`src/constants/`):** Усі опції фільтрів, ліміти, маршрути навігації та схеми полів форм знаходяться в `src/constants/`. Імпорт констант між різними фічами заборонений.
- **Локальні Tailwind-стилі:** Рядкові константи класів конкретного компонента (`INPUT_GROUP`, `TAB_LINK_BASE`) залишаються на початку відповідного `.tsx` файлу.

### 3. Маршрутизація та рольовий доступ (`src/router.tsx`)

- **Публічні маршрути:** `/` (`HomePage`), `/gallery` (`GalleryPage`), `/gallery/:id` (`ArtworkPage`), `/artists/:id` (`ArtistProfilePage`), `/search` (`SearchPage`) та `/login` (`LoginPage`).
- **Захищений кабінет (`/profile` — ролі: `user`, `artist`, `admin`):**
  - `/profile` → рольовий редірект (`ProfileIndexRedirect`): `admin` потрапляє на `/profile/admin`, а `user` та `artist` — на `/profile/settings`.
  - `/profile/settings` *(ролі: `user`, `artist`)* — Особисті дані, адреса, завантаження аватара (`FormData`) та подача заявки художника (`To become an artist` / `Application under review` / `Re-apply`). Для ролі `artist` відкриває поля `bio`, `style`, `statement`, категорії та соцмережі.
  - `/profile/favorites` *(ролі: `user`, `artist`)* — Сітка збережених улюблених картин.
  - `/profile/notifications` *(ролі: `user`, `artist`)* — Сповіщення про замовлення та модерацію.
  - `/profile/arts` *(тільки `artist`)* — Власні картини зі статусами (`approved`, `pending`, `sold`, `rejected`).
  - `/profile/arts/new` *(тільки `artist`)* — Форма публікації нової картини з кадруванням.
  - `/profile/admin` *(тільки `admin`)* — Панель модерації (`AdminModeration`) всередині `ProfileLayout`. Адмін бачить у `ProfileNavigation` лише вкладку `Admin` (зі збереженням мобільного виходу) і не має доступу до вкладок покупця/художника.
- **Аліас (`/admin`):** Редіректить на `/profile/admin`. `ProtectedRoute` обчислює дефолтний маршрут редіректу динамічно за роллю, щоб уникнути циклів перенаправлень.
- **Fallback-маршрут (`*`):** Рендерить `NotFoundPage` у `MainLayout` (`hideFooter`) із темним `Header` без блоків `PreFooter`/`Footer`.

### 4. Мережевий шар, черга оновлення токенів та синхронізація сесії

- **Підтримка `FormData` (`api.ts`):** Request-інтерцептор прибирає `application/json` для `FormData`, дозволяючи браузеру виставити multipart boundary.
- **Черга 401 (`tokenQueue.ts`):** Паралельні запити, що отримали `401`, стають у чергу під час виконання одного `POST /users/refresh/`, після чого повторюються з новим токеном (або очищують сесію з редіректом на `/login`).
- **Синхронізація сторів (`sessionSync.ts`):** Підписується на `useAuthStore` при старті застосунку. При вході завантажує `useProfileStore` (`/artists/profile/` або `/users/profile/` за роллю) та `useFavoritesStore` (пропускається для `admin`); при виході очищує всі користувацькі стори, включно з `useModerationStore`.

### 5. Логіка галереї, пошуку та оптимістичних лайків

- **Галерея (`useArtworkStore`):** Зберігає `filters` та `sort`. Хелпер `formatGalleryParams` формує query-параметри. `GalleryPage` кешує завантажені роботи між переходами через `useRef` і довантажує сторінки кнопкою `"See More"`.
- **Masonry-сітка (`ArtworkGrid`):** Балансує 2 колонки (`< 1024px`) або 3 колонки (`>= 1024px`) за сумою пропорцій (`image_height / image_width`), не змінюючи порядок сортування від сервера.
- **Пошук (`SearchPage`):** Використовує `useDebounce(trimmedQuery, 300)` для `GET /artworks/search/?text=`. Прапорець `isSearchPending` (`isSearching || trimmedQuery !== debouncedQuery`) блокує миготіння порожнього стану, а очищення інпуту миттєво повертає `galleryArtworks`.
- **Оптимістичні лайки (`useFavoritesStore`):** Миттєво оновлює `favoriteArtworkIds: Set<number>` в UI та автоматично відкочує зміни при помилці `POST/DELETE /favorites/`.

### 6. Адаптивний дизайн та анімації

- **Брейкпоінти:** Mobile-first (`393px`) → `md:` (`768px`) → `lg:` (`1024px–1440px`) → `xl:` (`1280px`). Глобальні відступи задаються через `.px-global` та `.pt-header`.
- **Fluid Scaling:** Складні сітки (`ArtworkPage`, `ArtistProfilePage`, `AdminModeration`) масштабуються між `1024px` та `1440px` за формулою `(Xpx / 1440) * 100 = Yvw` з обмежувачем `min()`, наприклад `lg:h-[min(52.08vw,750px)]`.
- **Анімації Hero:** Перший візит запускає каскад (`HeroLogo` → `HeroFrame` → `HeroSlider`) через `useAppStore`; повторні переходи трансформують `Logo` з хедера у `HeroLogo` через shared layout (`framer-motion`).

### 7. Робота з MSW-моками

- Вмикається через `VITE_USE_MOCKS=true` у `src/main.tsx`. Тестові email-префікси для входу наведені в `README.md`.
- У `src/mocks/data/artistsData.ts` описані всі 6 художників каталогу (`id: 10..15`).
- `src/mocks/data/moderationData.ts` та `src/mocks/handlers/moderation.ts` імітують черги модерації з живою синхронізацією: схвалення картини додає її в `MOCK_ARTWORKS` (`/gallery`), а схвалення заявки художника реєструє профіль у `MOCK_ARTISTS_DETAILS` (`/artists/:id`). Параметр `?mock_error=500` для `/notifications/` або `/profile/admin` симулює помилку сервера.

### 8. Пропонований API-контракт модерації (для бекенду)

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