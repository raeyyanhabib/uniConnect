# UniConnect Project Map

Paste or upload this file into any Claude or Gemini chat to give the AI full context on the UniConnect codebase, how files connect, and the project rules.

## 1. Overview & Quick Commands
UniConnect is a full-stack campus collaboration platform for university students (study partners, study groups, resource lending, direct messaging, notifications, lost-and-found, and admin moderation).

- **Frontend:** React 19, TypeScript, Vite 8 (`http://localhost:5173`)
- **Backend:** Node.js, Express 5, Prisma 6, SQLite (`http://localhost:3001`)
- **Validation & Security:** Zod, bcryptjs, jsonwebtoken (JWT), Helmet, CORS, rate limiting

### Scripts
- `npm run dev` - Run Express backend (`:3001`) and Vite frontend (`:5173`) concurrently
- `npm run build` - Generate Prisma client and build `dist/`
- `npm start` - Run production Express server (serves `/api/*` and `dist/`)
- `npm run db:push` - Push Prisma schema to SQLite (`server/prisma/dev.db`)
- `npm run seed` - Reset and seed database with the 5 students + 1 admin
- `npm test` - Run Node API integration test suite (`server/tests/api.test.js`)
- `npm run typecheck` - Run `tsc --noEmit`
- `npm run lint` - Run `eslint .`

### Seeded Accounts (all passwords: `128`)
- `l240690@lhr.nu.edu.pk` - Raeyyan Habib (`student`, username: `raeyyan`)
- `l240555@lhr.nu.edu.pk` - Abdul Rehman Ahmed (`student`, username: `abdulrehman`)
- `l240651@lhr.nu.edu.pk` - Rohan Sukhera (`student`, username: `rohan`)
- `l240981@lhr.nu.edu.pk` - Ahmed Ibrahim (`student`, username: `ahmed`)
- `l248788@lhr.nu.edu.pk` - Faizan Ashraf (`student`, username: `faizan`)
- `admin@university.edu` - Campus Admin (`admin`, username: `campus_admin`)

---

## 2. Architecture & Request Flow
```text
index.html
  -> src/main.tsx (loads styles/tokens.css + index.css + App)
    -> src/App.tsx (client-side page router, auth state, theme state, unread badge polling)
      -> src/components/layout/AppShell.tsx (Sidebar + TopBar + LegalModal + theme toggle)
      -> src/pages/*.tsx (feature views)
        -> src/services/api.ts (fetch wrapper adding Authorization: Bearer <JWT>)
          -> vite.config.ts (/api proxy :5173 -> :3001 in dev)
            -> server/index.js (Helmet, CORS, Correlation-Id, RateLimit, route mounting)
              -> server/routes/*Routes.js (authenticateToken / requireAdmin / privacy guard)
                -> server/controllers/*Controller.js (Zod validation, ABAC checks, clearCache)
                  -> @prisma/client -> server/prisma/schema.prisma -> SQLite (server/prisma/dev.db)
```

---

## 3. Complete File Map

### Root & Config
- `package.json` - Dependencies and npm scripts (`dev`, `build`, `start`, `seed`, `test`, `typecheck`, `lint`)
- `index.html` - HTML entry shell mounting `#root`
- `vite.config.ts` - Vite React plugin and `/api` dev proxy to `http://localhost:3001`
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` - TypeScript project references and strict compiler settings
- `eslint.config.js` - ESLint flat config for TypeScript + React hooks (ignores `dist` and rollback folder)
- `.gitignore` - Ignores `node_modules/`, `dist/`, `.env*` (except `.env.example`), `*.db*`, `Ralewayfont/`, and rollback snapshot
- `README.md` - Setup and production deployment guide
- `UniConnect_Presentation.pptx` - 12-slide project presentation with live app screenshots and speaker notes
- `public/favicon.svg` - App icon
- `public/fonts/Raleway-Regular.ttf`, `Raleway-Medium.ttf`, `Raleway-SemiBold.ttf`, `Raleway-Bold.ttf`, `Raleway-ExtraBold.ttf` - Self-hosted static Raleway fonts

### Frontend (`src/`)
- `src/main.tsx` - Mounts `App` and imports `styles/tokens.css` and `index.css`
- `src/App.tsx` - Root state router: stores `currentUser`, `currentPage`, `theme` (`light`/`dark`), and polls unread message/notification counts
- `src/styles/tokens.css` - `@font-face` for Raleway and CSS variables for Light Mode (`:root`) and Pitch-Black Dark Mode (`:root[data-theme="dark"]`)
- `src/styles/theme.ts` - JS style token object (`C`) and reusable style objects (`inp`, `btnP`, `btnBrand`, `btnS`, `btnD`, `btnG`, `cardStyle`) mapped to CSS variables
- `src/index.css` - Global reset, focus-visible rings, `.tabular-nums`, button/card transitions, chat bubbles, modal overlay, and `<768px` responsive grid/sidebar rules
- `src/types/index.ts` - Shared TypeScript interfaces (`User`, `Resource`, `Announcement`, `StudyGroup`, `TabData`, `AuthPageProps`)
- `src/services/api.ts` - `api.{get,post,put,patch,delete}` wrapper plus `setToken`/`getToken` backed by `localStorage` (`uc_token`)
- `src/data/mockData.ts` - Fallback user objects (`currentUserData`, `adminUserData`) if legacy login parsing fails
- `src/components/layout/AppShell.tsx` - Sidebar navigation (with live unread badges), TopBar (theme toggle, notification/message triggers, profile shortcut), mobile drawer, and legal footer links
- `src/components/ui/index.tsx` - Shared UI primitives: `Avatar`, `Badge`, `StatusBadge`, `StarRating`, `SectionHeader`, `Tabs`, `StatCard`, `Modal` (with `Escape` key handler), `FormField`, `EmptyState`, `StudentCard`, `ResourceCard`
- `src/components/ui/LegalModals.tsx` - `LegalModal` displaying Privacy Policy and Terms & Conditions
- `src/pages/AuthPages.tsx` - `LoginPage`, `AdminLoginPage`, `RegisterPage` (with campus email & enrollment year validation), `VerifyStudentPage`, `ResetPasswordPage`
- `src/pages/DashboardPage.tsx` - Student home summary stats (`GET /api/users/dashboard`), rotating campus guidelines strip, live University News & Society Events feed, and Society Event Submission modal
- `src/pages/ProfilePage.tsx` - View profile + live stats, edit display name & unique `@username` (`PUT /api/users/me`), privacy visibility toggle, and password change (`PUT /api/users/password`)
- `src/pages/StudyPartnersPage.tsx` - Search students, send/accept/decline partner requests, and remove partners
- `src/pages/StudyGroupsPage.tsx` - My Groups, Discover public groups across accounts, Create Group, view group members/announcements, join/leave, remove member
- `src/pages/ResourcesPage.tsx` - Browse campus listings, Post Resource, My Listings (pause/resume/delete), Borrow Requests (approve/reject), Lending History (mark returned)
- `src/pages/MessagesPage.tsx` - Partner conversations list, instant new-conversation hydration, polling chat thread, unread per-conversation badges
- `src/pages/NotificationsPage.tsx` - Lists unread notifications; clicking one or "Mark all read" marks them read in DB and removes them from view
- `src/pages/LostFoundPage.tsx` - Lost & Found feed, filter tabs, report item modal, and Mark Resolved action
- `src/pages/AdminPages.tsx` - `AdminDashboardPage`, `AdminUsersPage` (block/unblock), `AdminResourcesPage` (remove), `AdminReportsPage` (resolve/escalate), `AdminNewsEventsPage` (publish official news & review society proof submissions)

### Backend (`server/`)
- `server/index.js` - Express app entrypoint: Helmet, CORS, `1mb` JSON limit, `X-Correlation-Id` JSON logging, rate limiters, API route mounting, `/api/health` DB check, static `dist/` serving, and background jobs
- `server/.env.example` - Template for `PORT`, `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV`, `CLIENT_URL`
- `server/middleware/auth.js` - `authenticateToken` (JWT verification) and `requireAdmin` (RBAC admin guard)
- `server/middleware/cache.js` - In-memory GET response cache (`cacheMiddleware`) and `clearCache()` invalidation helper
- `server/middleware/rateLimit.js` - Sliding-window IP+route rate limiter returning HTTP `429` + `Retry-After`
- `server/routes/authRoutes.js` + `server/controllers/authController.js` - Register (with campus email + future-year validation), login, and `/me`
- `server/routes/userRoutes.js` - `/api/users/dashboard`, `GET/PUT /api/users/me`, `PUT /api/users/password`
- `server/routes/partnerRoutes.js` - `/api/partners`, `/search`, `/requests`, accept/decline, and remove partner
- `server/routes/groupRoutes.js` + `server/controllers/groupController.js` - Group CRUD, `/mine`, `/discover`, join, leave, creator-only member removal, member-only announcements
- `server/routes/resourceRoutes.js` + `server/controllers/resourceController.js` - Resource CRUD, pause/resume, borrow requests, approve/reject, history, mark returned
- `server/routes/messageRoutes.js` - Direct conversations, unread count, mark-read on open, send message (blocks `role === 'admin'` with `403`)
- `server/routes/notificationRoutes.js` - Unread notification feed (`isRead: false`), mark one read, mark all read
- `server/routes/lostFoundRoutes.js` - List, report, and resolve lost/found items (reporter or admin)
- `server/routes/adminRoutes.js` - Admin metrics, user block/unblock, resource removal, report updates (`authenticateToken` + `requireAdmin`)
- `server/routes/newsEventRoutes.js` - Official university news & society events (`/api/news-events`): student feed, society submission with proof (`pending`), admin moderation (`approve`/`reject`), and direct admin publishing (`published`)
- `server/routes/reportRoutes.js` + `server/controllers/reportController.js` - `GET /api/reports/pdf` PDFKit summary stream
- `server/services/backgroundJobs.js` - Periodic maintenance status logger (skipped when `NODE_ENV=test`)
- `server/prisma/schema.prisma` - Prisma SQLite schema (15 models including `User` with `username`, `CampusNewsEvent`, `PartnerRequest`, `StudyGroup`, `Resource`, `Transaction`, `Conversation`, `Message`, `Notification`, `LostAndFound`, `Report`)
- `server/prisma/seed.js` - Database reset and seed script for the 5 students, 1 admin, groups, conversations, notifications, resources, lost/found item, and campus news/events
- `server/tests/api.test.js` - Node built-in test runner + Supertest integration suite (15 tests)

---

## 4. Page -> API -> Backend -> Prisma Linkage

| Frontend Page | API Endpoints Used | Backend Handler | Prisma Models |
| :--- | :--- | :--- | :--- |
| `AuthPages.tsx` | `POST /api/auth/login`, `POST /api/auth/register` | `authRoutes.js` -> `authController.js` | `User` |
| `DashboardPage.tsx` | `GET /api/users/dashboard`, `GET/POST /api/news-events`, `GET /api/news-events/mine` | `userRoutes.js`, `newsEventRoutes.js` | `User`, `PartnerRequest`, `GroupMember`, `Resource`, `Transaction`, `CampusNewsEvent` |
| `ProfilePage.tsx` | `GET/PUT /api/users/me`, `PUT /api/users/password`, `GET /api/users/dashboard` | `userRoutes.js` | `User` |
| `StudyPartnersPage.tsx` | `GET /api/partners`, `/search`, `/requests`, `POST/PUT /api/partners/requests`, `DELETE /api/partners/:id` | `partnerRoutes.js` | `User`, `PartnerRequest`, `Notification` |
| `StudyGroupsPage.tsx` | `GET /api/groups/mine`, `/discover`, `/:id`, `POST /api/groups`, `/join`, `/announcements`, `DELETE /leave`, `/members/:userId` | `groupRoutes.js` -> `groupController.js` | `StudyGroup`, `GroupMember`, `GroupAnnouncement` |
| `ResourcesPage.tsx` | `GET /api/resources`, `/mine`, `/borrow-requests`, `/history`, `POST /api/resources`, `/:id/borrow`, `PATCH /:id/toggle`, `PUT /borrow-requests/:id`, `/return`, `DELETE /:id` | `resourceRoutes.js` -> `resourceController.js` | `Resource`, `Transaction`, `Notification` |
| `MessagesPage.tsx` | `GET /api/messages`, `/unread-count`, `/:id/messages`, `POST /api/messages/send`, `GET /api/partners` | `messageRoutes.js`, `partnerRoutes.js` | `Conversation`, `Message`, `Notification`, `PartnerRequest` |
| `NotificationsPage.tsx` | `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` | `notificationRoutes.js` | `Notification` |
| `LostFoundPage.tsx` | `GET/POST /api/lost-found`, `PUT /api/lost-found/:id/resolve` | `lostFoundRoutes.js` | `LostAndFound` |
| `AdminPages.tsx` | `GET /api/admin/dashboard`, `/users`, `/resources`, `/reports`, `PUT /users/:id/block`, `/reports/:id`, `DELETE /resources/:id`, `GET/POST /api/news-events`, `PUT /api/news-events/:id/review` | `adminRoutes.js`, `newsEventRoutes.js` | `User`, `Resource`, `Transaction`, `StudyGroup`, `Report`, `LostAndFound`, `CampusNewsEvent` |

---

## 5. Key Rules & Guardrails for Future Edits
1. **Campus Email Validation:** Enforced in both `AuthPages.tsx` and `authController.js`. Accepts `{L|I|K|P|M|F}{YY}{4digits}@{lhr|isb|khi|pwr|mul|fsd}.nu.edu.pk` and rejects `YY > (currentYear % 100)`.
2. **Privacy & RBAC/ABAC:**
   - `/api/admin/*` requires `authenticateToken` + `requireAdmin` (`role === 'admin'`).
   - `/api/messages/*` explicitly rejects `role === 'admin'` with `403 Forbidden` so admins cannot read private student messages.
   - Public partner and resource endpoints strip personal email addresses (`email`) and show only display names and `@username` handles.
   - Ownership checks (ABAC) guard group member removal, resource toggling/deletion, borrow approvals, return marking, and lost-and-found resolution.
3. **Cross-Account Sync:** Always call `clearCache()` after mutations in controllers, and avoid caching user-specific or fast-changing feeds (`/api/groups/mine`, `/api/groups/discover`, `/api/resources`).
4. **Notifications Behavior:** `GET /api/notifications` returns only `isRead: false` records; marking one or all read deletes them from the unread list and refreshes `AppShell` badges immediately.
5. **Styling & UI Rules:**
   - Light mode: `#F8FAFC` canvas, `#FFFFFF` surfaces, `#3B5BDB` Academic Indigo brand, `#F06543` Coral Spark CTAs.
   - Dark mode (`[data-theme="dark"]`): `#000000` canvas, `#0A0A0A` surfaces, `#FFFFFF` text, same `#3B5BDB` and `#F06543` accents, zero gradients.
   - Self-hosted `Raleway` font everywhere, `lining-nums` on numerals, no emojis, no em-dashes, and `Escape` closes all modals.
