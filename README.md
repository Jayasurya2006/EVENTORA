# EVENTORA

> **Every Event. One Seamless Experience.**

EVENTORA is a full-stack event ticket booking platform: people discover events, see **live seat availability**, book tickets, and keep each ticket as an **Event Passport** (reference + QR code). Admins run the catalogue from a separate back office.

Built for the Incubyte Software Craftsperson Apprentice assessment.

![Landing page](screenshots/01-home.png)

---

## Contents

1. [Overview](#1-overview) · 2. [Product concept](#2-product-concept) · 3. [Features](#3-features) · 4. [Tech stack](#4-technology-stack) · 5. [Architecture](#5-architecture) · 6. [Folder structure](#6-folder-structure) · 7. [Database schema](#7-database-schema) · 8. [Relationships](#8-database-relationships) · 9. [API](#9-api-endpoints) · 10. [Requirements](#10-installation-requirements) · 11-16. [Setup & run on Windows 11 + VS Code](#11-setup-on-windows-11--vs-code) · 17. [Tests](#17-running-tests) · 18. [TDD](#18-tdd-workflow) · 19. [Concurrency](#19-concurrency-handling) · 20. [Security](#20-security-decisions) · 21. [Screenshots](#21-screenshots) · 22. [Limitations](#22-known-limitations) · 23. [Future work](#23-future-improvements) · 24. [AI usage](#24-my-ai-usage) · [Deployment](#deployment)

## 1. Overview

| Part | What it is |
|---|---|
| `backend/` | Node.js + TypeScript + Express REST API, Prisma ORM, PostgreSQL |
| `frontend/` | React + TypeScript + Vite + Tailwind CSS single-page app |
| `docs/` | OpenAPI spec (`openapi.yaml`) and the test report |
| `.github/workflows/ci.yml` | CI: typecheck, lint, format, migrate, test, build (both apps) |

## 2. Product concept

Most ticketing sites bury the one thing you want to know: *is there still room?* EVENTORA puts availability first. The landing page is laid out like a printed **programme** (big date numerals, one line per event, seats left on every row) instead of a wall of cards, and every event gets generated cover artwork derived from its category and code, so the catalogue looks designed even with no photography.

**Event Passport** (the optional unique feature): every confirmed booking becomes a ticket stub built from real booking data: event details, quantity, total paid, booking date, status, a unique reference such as `EVT-7K3M9Q2XPA`, and a QR code that encodes that reference. Cancelled bookings are stamped and their QR is withdrawn. Tickets can be printed.

**Design language.** Public app = "Night": navy `#0A1020`, bone text, one amber accent `#FFB020`; **Sora** for headings and **DM Sans** for body (self-hosted through `@fontsource`, so there are no Google Fonts requests). Admin = "Paper": cool light surfaces, a deep navy rail and a teal accent, so the back office feels like a different tool. Tokens live in `frontend/src/styles/index.css`.

## 3. Features

**Visitors / users**
- Register and sign in (JWT), session restore, graceful handling of expired sessions
- Browse upcoming events with search (name or venue), category, date and price filters, sorting and pagination; filters live in the URL so views are shareable
- Event page with remaining seats, quantity stepper, exact total, sold-out and started states
- Book tickets, see the Event Passport, print it
- *My tickets* with Upcoming / Past-and-cancelled tabs and a confirmation dialog before cancelling

**Admins**
- Overview: revenue, tickets sold, upcoming events, members, revenue-by-event chart, latest bookings
- Create, edit, delete events; add seats; search all events including past ones
- Every admin API route is authorised on the server, not just hidden in the UI

## 4. Technology stack

Exactly the stack requested, with these version choices (and why):

| Area | Choice |
|---|---|
| Runtime | Node.js 22 (works on >= 20.19) |
| API | Express **5**, TypeScript 5, Zod 4 (validation), Helmet, CORS allow-list, `express-rate-limit`, Pino logging, JWT (`jsonwebtoken`), bcrypt |
| Database | PostgreSQL 16, **Prisma 6.19** (pinned: stable; Prisma 8 is still a release candidate) |
| Web | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios, React Hook Form + Zod, TanStack Query 5, Lucide icons, Sonner toasts, Recharts (admin chart only), `qrcode.react` |
| Tests | Jest 30, ts-jest, Supertest, React Testing Library, jest-dom, user-event |
| Quality | ESLint 9, Prettier, GitHub Actions |

Compatibility adjustments made (smallest possible):
- `@eslint/js` pinned to v9 to match ESLint 9 (v10 needs ESLint 10).
- Prisma uses `engineType = "client"` with the `@prisma/adapter-pg` driver adapter (queries run over `node-postgres`).
- Frontend tests need `@testing-library/dom` (a peer dependency of React Testing Library) and a `TextEncoder` polyfill for jsdom. Both are included.
- Frontend tests use Jest (as requested) rather than Vitest; `import.meta.env` is isolated in one file (`src/lib/config.ts`) that Jest replaces with a stub.

## 5. Architecture

```
React SPA ──HTTP/JSON──▶ Express routes ─▶ validate (Zod) ─▶ controller ─▶ service ─▶ repository ─▶ Prisma ─▶ PostgreSQL
                              │                                      (business rules)   (DB access)
                      authenticate / authorize / rate-limit / error-handler (centralised)
```

- **Routes** declare endpoints and the middleware chain. **Controllers** translate HTTP to service calls. **Services** hold *all* business rules (booking, cancellation, price snapshot). **Repositories** wrap Prisma. **Middleware** handles cross-cutting concerns. **Validators** are Zod schemas.
- One response envelope for success and errors; one place (`error-handler.ts`) turns every failure into JSON and hides internals in production.
- Frontend: pages compose components; server state lives in TanStack Query (hooks in `src/hooks`); the only place that talks HTTP is `src/services`.

## 6. Folder structure

```
eventora/
├─ backend/
│  ├─ prisma/            schema.prisma, migrations/, seed.ts
│  ├─ scripts/           create-databases.sql
│  ├─ src/
│  │  ├─ config/         env.ts (validated env), database.ts
│  │  ├─ controllers/ services/ repositories/ routes/
│  │  ├─ middleware/     authenticate, authorize, validate, error-handler, not-found
│  │  ├─ validators/ utils/ types/
│  │  ├─ app.ts          createApp() - used by the server AND the tests
│  │  └─ server.ts
│  └─ tests/             unit/, integration/, helpers/
├─ frontend/
│  ├─ src/
│  │  ├─ components/     common/ layout/ events/ bookings/ admin/
│  │  ├─ pages/ layouts/ routes/ context/ hooks/ services/ types/ utils/ styles/
│  │  └─ main.tsx
│  └─ tests/             component + util + API-client tests
├─ docs/                 openapi.yaml, TEST-REPORT.md
├─ e2e/                  optional Playwright smoke test
├─ prompts/              AI conversation exports (see its README)
├─ screenshots/
├─ .github/workflows/ci.yml
└─ .vscode/              recommended extensions, tasks
```

## 7. Database schema

Three tables (`prisma/schema.prisma`, migration in `prisma/migrations/20261210000000_init`):

| Table | Key columns |
|---|---|
| `users` | `id` UUID PK, `fullName`, `email` **UNIQUE**, `passwordHash`, `role` enum `USER`/`ADMIN` (default `USER`), timestamps |
| `events` | `id` UUID PK, `eventCode` **UNIQUE**, `name`, `description`, `venue`, `category`, `imageUrl?`, `eventDateTime`, `ticketPrice` **Decimal(10,2)**, `totalSeats`, `availableSeats`, timestamps |
| `bookings` | `id` UUID PK, `bookingReference` **UNIQUE**, `userId` FK, `eventId` FK, `tickets`, `unitPriceAtBooking` Decimal(10,2), `totalPrice` Decimal(12,2), `bookingDate`, `status` enum `CONFIRMED`/`CANCELLED`, `cancelledAt?`, timestamps |

**Indexes:** events by `eventDateTime`, `category`, `venue` (+ unique `eventCode`); bookings by `userId`, `eventId`, `status` (+ unique `bookingReference`).

**Database-level guarantees (CHECK constraints in the migration):** `availableSeats >= 0`, `availableSeats <= totalSeats`, `totalSeats >= 0`, `ticketPrice >= 0`, `tickets >= 1`, `totalPrice >= 0`. Even a buggy query can never oversell.

**Money** is `Decimal` in the database, `Prisma.Decimal` in the API, **decimal strings** in JSON and integer paise in the browser. No floating-point arithmetic touches money.

## 8. Database relationships

- One **user** has many **bookings**.
- One **event** has many **bookings**.
- Each **booking** belongs to exactly one user and one event.
- Both foreign keys are `ON DELETE RESTRICT`. This implements the **event deletion policy**: an event with *any* booking record (confirmed or cancelled) cannot be deleted (HTTP 409), so history is never orphaned. Events with no bookings can be deleted.

## 9. API endpoints

Full details (parameters, bodies, responses, errors) are in [`docs/openapi.yaml`](docs/openapi.yaml). Paste it into <https://editor.swagger.io> to browse it. Base URL: `http://localhost:4000/api`.

| Method & path | Auth | Role | Purpose |
|---|---|---|---|
| `GET /health` | none | - | Liveness check |
| `POST /auth/register` | none (rate-limited) | - | Create a USER account |
| `POST /auth/login` | none (rate-limited) | - | Get a JWT |
| `GET /auth/me` | Bearer | any | Current user |
| `GET /events` | optional | - | Upcoming events: search `q`, `category`, `date`, `minPrice`, `maxPrice`, `sortBy`, `order`, `page`, `pageSize` |
| `GET /events/search?q=` | optional | - | Same, `q` required |
| `GET /events/:id` | none | - | One event |
| `POST /events` | Bearer | **ADMIN** | Create event |
| `PUT /events/:id` | Bearer | **ADMIN** | Update event |
| `DELETE /events/:id` | Bearer | **ADMIN** | Delete event (409 if it has bookings) |
| `POST /events/:id/add-seats` | Bearer | **ADMIN** | Add seats atomically |
| `GET /events/:id/stats` | Bearer | **ADMIN** | Seats, bookings, exact revenue |
| `POST /events/:id/book` | Bearer | any | Book `{ "tickets": n }` |
| `GET /bookings/me` | Bearer | any | My bookings |
| `GET /bookings/:id` | Bearer | owner/admin | One ticket |
| `POST /bookings/:id/cancel` | Bearer | owner | Cancel a booking |
| `GET /admin/overview` | Bearer | **ADMIN** | Dashboard totals |

Status codes: `200`, `201`, `204` (delete), `400` (validation, with per-field `details`), `401` (no/invalid/expired token), `403` (wrong role or not the owner), `404`, `409` (conflicts: duplicate, not enough seats, event started, already cancelled), `429` (rate limited), `500`. There is no `422`: validation failures use `400` consistently.

Example:
```http
POST /api/events/5b0c…/book        Authorization: Bearer <token>
{ "tickets": 2 }

201 { "success": true, "data": { "booking": {
  "bookingReference": "EVT-7K3M9Q2XPA", "tickets": 2,
  "unitPriceAtBooking": "899.00", "totalPrice": "1798.00", "status": "CONFIRMED", … } } }
```

## 10. Installation requirements

- **Node.js 22 LTS** (>= 20.19) with npm 10+
- **PostgreSQL 16** (15 or newer should work)
- **Git**
- **VS Code** (recommended extensions are listed in `.vscode/extensions.json`)
- Internet access for `npm install` (Prisma downloads its migration engine the first time)

## 11. Setup on Windows 11 + VS Code

All commands are PowerShell (the VS Code integrated terminal on Windows 11 uses it by default).

### 11.1 Install the tools (once)
1. Node.js 22 LTS from <https://nodejs.org> (tick the option to install the build tools only if you are asked; `bcrypt` ships prebuilt binaries for Windows).
2. Git from <https://git-scm.com>.
3. PostgreSQL 16 from <https://www.postgresql.org/download/windows/> (the EDB installer). **Remember the password you set for the `postgres` user.** Keep the default port `5432`.
4. If `npm` is blocked with "running scripts is disabled", run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

Check: `node -v`, `npm -v`, `git --version`.

### 11.2 Open the project
Right-click `EVENTORA-Complete-Project.zip` and choose *Extract All*. You get a folder `EVENTORA-Complete-Project` that contains `backend`, `frontend` and `docs`. Then:
```powershell
cd path\to\EVENTORA-Complete-Project
code .
```
Accept the "install recommended extensions" prompt.

### 11.3 Create the databases
Open **SQL Shell (psql)** from the Start menu, log in as `postgres`, and run the contents of `backend/scripts/create-databases.sql` after replacing `CHANGE_ME` with a password you choose. (You can also paste it into pgAdmin's Query Tool.) This creates the role `eventora` and two databases: `eventora_dev` (the app) and `eventora_test` (tests only; the test runner refuses to reset any database whose name does not end in `_test`).

### 11.4 Backend setup
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Edit `backend/.env`:
- `DATABASE_URL` / `TEST_DATABASE_URL`: replace `USER:PASSWORD` with `eventora` and your password. If the password contains special characters (`@ : / # ?`), URL-encode them.
- `JWT_SECRET`: generate one with
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`: the first admin account (password needs 8+ chars with upper case, lower case and a digit).

Create the tables and sample data:
```powershell
npx prisma generate
npx prisma migrate deploy
npm run seed
```
(`npm run db:setup` runs those three in one go.) The seed is idempotent: it creates the admin only if missing and adds 13 sample events without overwriting live data.

### 11.5 Frontend setup
```powershell
cd ..\frontend
npm install
```
No `.env` is needed in development: Vite forwards `/api` to `http://localhost:4000`.

### 11.6 Run the app
Two terminals (or VS Code: *Terminal > Run Task > Run both*):
```powershell
# terminal 1
cd backend;  npm run dev        # API on http://localhost:4000
# terminal 2
cd frontend; npm run dev        # web on http://localhost:5173
```
Open <http://localhost:5173>. Sign in as the admin you seeded to reach the back office at `/admin`; register a normal account to book tickets.

Optional one-command start: in the project root run `npm install` once, then `npm run dev`.

### 11.7 Environment configuration
| Variable (backend/.env) | Purpose |
|---|---|
| `NODE_ENV` | `development` / `test` / `production` (production hides error internals) |
| `PORT` | API port (default 4000) |
| `DATABASE_URL` | App database |
| `TEST_DATABASE_URL` | **Test** database (must be named `*_test`) |
| `JWT_SECRET` | >= 32 chars; never commit |
| `JWT_EXPIRES_IN` | e.g. `1h` |
| `BCRYPT_ROUNDS` | default 12 |
| `AUTH_RATE_LIMIT_MAX` | login/register attempts per IP per 15 min (default 30) |
| `CORS_ORIGINS` | comma-separated allowed browser origins |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | used only by `npm run seed` |

Frontend: `VITE_API_URL` (production only; the public API URL ending in `/api`). No secrets ever go into frontend code.

### 11.8 Prisma migration commands
```powershell
npx prisma migrate deploy      # apply committed migrations (use this to set up a database)
npx prisma migrate dev --name describe_change   # create a new migration after editing schema.prisma
npx prisma studio              # browse the data in a browser
```

### 11.9 Troubleshooting
| Symptom | Fix |
|---|---|
| `P1001 Can't reach database` | PostgreSQL service is not running (Services app > postgresql-x64-16 > Start) or the URL/password is wrong |
| `TEST_DATABASE_URL is not set` | You skipped `Copy-Item .env.example .env`, or the value is empty |
| `Invalid environment configuration -> JWT_SECRET` | The secret in `.env` is shorter than 32 characters |
| Port 4000 or 5173 already in use | Change `PORT` in `.env` (and the proxy target in `frontend/vite.config.ts`), or stop the other process |
| Seed says password too weak | Use 8+ characters with upper case, lower case and a digit |

## 17. Running tests

PostgreSQL must be running and `TEST_DATABASE_URL` set (the suites use a **real** PostgreSQL database, never an in-memory substitute; it is rebuilt from the migration SQL at the start of each run).

```powershell
cd backend;  npm test            # 125 tests, 11 suites
cd frontend; npm test            # 55 tests, 7 suites
# from the root:  npm test       # runs both
```
Also: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` in each app. See [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md) for the recorded results.

**What the backend tests cover:** auth (register, duplicates, invalid email, weak passwords, login, wrong password, no user enumeration, invalid/expired/orphaned tokens, protected endpoint, rate limiting); authorization (user vs admin on every management route); events (create, duplicate code, required fields, invalid/past dates, negative price, seat validation, search, filters, sorting, pagination, update, delete policy, atomic add-seats); bookings (success, 0/negative/decimal/string tickets, insufficient seats, sold out, past events, exact totals, price snapshot, history, ownership, double cancel, cancel after start, seat restoration); **concurrency** (below); statistics; seed script; database constraints.

**Frontend tests** exercise behaviour, not snapshots: form validation and submission, API error display, role redirects, event rendering and filters (including a regression test for a filter race condition), URL-synced search, quantity limits and exact totals, duplicate-submit prevention, sold-out/started states, cancellation confirmation flow, admin-only controls, ticket/QR rendering, the API client's expired-token handling.

## 18. TDD workflow

**Backend: test-first (red, green, refactor).** For each feature the tests were written and committed first, run to show them failing, then the minimum code was written to make them pass:

```
8ad49e0 chore: initialize TypeScript Express backend tooling
74d635d test: add health and not-found endpoint tests (red)
7521746 feat: add Express app with health check, error envelope, helmet and CORS allowlist
8e3307f feat: add Prisma schema, initial migration and CHECK constraints
e21fe2e feat: wire Prisma client with pg adapter; database integrity tests pass
466ad01 test: add auth, JWT, password and authorization tests (red)
a299f2a feat: implement registration, login, JWT auth and role authorization
0ac4c2a test: add event management, search, filter and pagination tests (red)
7799a07 feat: implement event management with search, filters, pagination and seat guards
fe3df0f test: add booking, cancellation and concurrency tests (red)
4ca1ecf feat: implement transactional booking, cancellation and booking history
85a34c8 test: add admin statistics tests (red)
25e82c2 feat: add per-event statistics and admin overview endpoints
1b2fe52 test: add seed script tests (red)
43cf3a1 feat: add idempotent seed script for admin and sample events
```
Example from the booking phase: 29 of 30 booking/concurrency tests failed (red) before any booking code existed; after implementation all 116 then-existing tests passed (green). As a **mutation check** I deleted the `availableSeats >= tickets` guard from the booking query; 4 of the 5 concurrency tests then failed, proving they genuinely detect overselling. The guard was restored.

**Honest caveats:**
- The database-integrity tests were committed together with the schema (`8e3307f`), so that pair is not a separate red commit. (Tests were still written before the Prisma client wiring that makes them pass.)
- **Frontend tests were written after the components**, not test-first. They were then used to find real problems; the browser run exposed three bugs the unit tests could not (an effect returning a non-function, a React Router search-param race, and an admin post-login redirect race). Regression tests were added for the latter two.
- The history was authored in one AI-assisted session; the commits are real but were all created by that session. Add your own commits for your own changes.

## 19. Concurrency handling

The risk: two users book the last seat at the same instant. A "read seats, check, then write" implementation lets both succeed and oversells.

**Booking** (`booking.service.ts`) runs in one Prisma transaction:
1. A single guarded `UPDATE`:
   ```sql
   UPDATE events SET "availableSeats" = "availableSeats" - $n
   WHERE id = $id AND "availableSeats" >= $n AND "eventDateTime" > now();
   ```
   PostgreSQL takes a **row-level write lock** for it. A competing booking waits until this transaction commits, then re-evaluates the `WHERE` clause against the new row (PostgreSQL's default `READ COMMITTED` behaviour). There is no gap between "check" and "write", so two requests can never both claim the same seat.
2. If the update matched 0 rows, nothing changed. The service then works out *why* (event missing, already started, or not enough seats) to return a precise `404`/`409`.
3. Still inside the transaction, with the lock held, it reads the current ticket price and inserts the booking with `unitPriceAtBooking` and `totalPrice = price x tickets` (exact decimal arithmetic).
4. Any failure rolls the whole transaction back, including the seat reduction.

**Cancellation** is a guarded state transition: `UPDATE bookings SET status='CANCELLED' WHERE id=? AND userId=? AND status='CONFIRMED' AND event.start > now()`. Only one concurrent request can win that transition, and **only the winner restores seats**, so seats are restored exactly once however many times the request is repeated.

**Other atomic operations:** add-seats is a single `UPDATE ... SET x = x + n`; lowering total seats uses a guard (`availableSeats >= reduction`) so it can never go below seats already booked.

**Safety nets:** `CHECK` constraints (`availableSeats` between 0 and `totalSeats`) and a UNIQUE index on `bookingReference` (a collision, which is astronomically unlikely, is retried).

**Why not `SERIALIZABLE`?** It would also be correct but would require retry logic for serialization failures. A guarded atomic `UPDATE` is simpler, faster and sufficient because each booking touches one row.

**Proof (tests, `tests/integration/concurrency.test.ts`):** 30 simultaneous bookings for 10 seats produce exactly 10 successes and 20 `INSUFFICIENT_SEATS`; two users racing for the last seat produce one winner; mixed quantities never exceed capacity; 8 parallel cancellations of one booking restore seats once; interleaved bookings and cancellations keep `total - available == sum(confirmed tickets)`. These ran 5 times in a row without a failure. (They fire requests in parallel through one Node process, which shares a connection pool of up to 10 connections, so they exercise real database contention.)

## 20. Security decisions

- **Passwords:** bcrypt (12 rounds, configurable); never stored in plain text, never returned; login runs a bcrypt compare even for unknown emails so response time does not reveal which emails exist, and returns the same message for wrong email and wrong password.
- **JWT:** HS256, signed with a >= 32-character secret from the environment, with `sub` (user id), `role` and an expiry. Expired and invalid tokens are distinguished (`TOKEN_EXPIRED`) so the UI can sign the user out gracefully.
- **Roles are never trusted from the client.** Registration ignores any `role` field; `authenticate` re-loads the user from the database on every request (a deleted user or changed role takes effect immediately); `authorize('ADMIN')` guards every management route. The first admin exists only through the seed script using environment variables.
- **Validation:** every request body, query and path parameter is parsed with Zod; unknown fields are stripped.
- **Headers/CORS:** Helmet; CORS restricted to `CORS_ORIGINS`; request body limited to 100 KB.
- **Rate limiting** on register and login.
- **Errors:** one handler; in production the client never sees stack traces or database errors. Logs redact `Authorization` headers and password fields.
- **Ownership checks** on booking read and cancel.
- **No secrets in git:** `.env` is ignored; `.env.example` has placeholders; CI uses throwaway credentials for its service container only.
- **SQL injection:** all queries go through Prisma (parameterised); no string-built SQL with user input.
- **Frontend:** React escapes output by default; the JWT is kept in `localStorage` (see limitations); route guards are UX only, the API is the authority.

## 21. Screenshots

| | |
|---|---|
| ![Discover](screenshots/02-discover.png) Discover with filters | ![Event](screenshots/04-event-details.png) Event details and booking |
| ![Passport](screenshots/05-event-passport.png) Event Passport | ![My tickets](screenshots/06-my-tickets.png) My tickets |
| ![Cancel](screenshots/07-cancel-confirm.png) Cancellation confirmation | ![Register](screenshots/03-register.png) Create account |
| ![Admin](screenshots/11-admin-overview.png) Admin overview | ![Manage](screenshots/12-admin-events.png) Manage events |
| ![Create](screenshots/13-admin-create-event.png) Create event | ![Mobile](screenshots/08-mobile-home.png) Mobile home |
| ![Filters](screenshots/09-mobile-filters.png) Mobile filter sheet | ![Mobile event](screenshots/10-mobile-details.png) Mobile event page |

These were captured from the running app by a scripted real-browser run (`e2e/smoke.py`).

## 22. Known limitations

Please read these; they are real.

1. **Windows was not tested.** Everything was built and verified on Ubuntu 24.04 with Node 22 and PostgreSQL 16. The setup above follows the standard Windows path, but you are its first real test.
2. **`prisma migrate deploy` with the native engine was not run in the build environment** (its binary download is blocked there). The migration SQL was generated with `prisma migrate diff` and applied to PostgreSQL by the test harness and a dev database using the same SQL files, so the schema is exercised constantly, but the official CLI path is **verified only by CI and your machine**. If `prisma migrate deploy` complains, tell whoever reviews this; the SQL itself is standard PostgreSQL.
3. **No payment step.** Booking confirms immediately (price is recorded, no gateway). There are no emails.
4. **JWT in `localStorage`** is simple but readable by injected scripts (XSS). A production system might prefer httpOnly cookies plus CSRF protection and refresh tokens.
5. **No seat holds**: seats are claimed at the moment of booking, not while a user is deciding.
6. **Events with booking history cannot be deleted** (by design). There is no "archive" flag yet.
7. **Admins cannot promote users in the UI** (database or seed only).
8. UI limits a single booking to 10 tickets; the API allows up to 100.
9. Dates are displayed in the viewer's local time; "date" filters use UTC calendar days.
10. Single currency (INR).
11. Image upload is not supported: events use a pasted image URL or generated artwork.
12. The main JS bundle is about 600 KB (admin pages and charts are split out and loaded lazily).
13. Frontend tests were written after the code (see TDD section).
14. Not deployed anywhere; deployment files are prepared but unexercised.

## 23. Future improvements

Payments with idempotency keys; email confirmations and calendar files; short-lived seat holds; waiting lists; seat maps; httpOnly cookie sessions and refresh tokens; archive/soft-delete for events; role management UI; image uploads; localisation and multi-currency; ticket scanning app for entrances; OpenAPI served from the API; end-to-end tests in CI.

## 24. My AI usage

> **This section is partly a template. The assessment asks you to describe your own understanding, so the parts in brackets are for you to complete in your own words. Do not submit it unedited.**

**Tools used:** Claude (Anthropic), through the claude.ai chat interface, with its sandboxed Linux environment for running code. [Add any other tool you used.]

**What the AI did (factual):** from your master instruction it proposed the architecture, wrote the Prisma schema and migration, the Express API, the React app, the tests, the CI workflow, the OpenAPI file and this README; it ran the test suites, a real-browser end-to-end run and the builds, and fixed the failures those revealed. The full conversation exports belong in `prompts/`.

**What I reviewed:** [List what you actually read and checked: e.g. the booking transaction, the auth middleware, the Prisma schema, the tests.]

**What I personally changed, tested and understood:** [Describe changes you made, what you ran on your own machine, and what you could explain, e.g. why the booking uses a guarded UPDATE, why money is Decimal, why roles are re-read from the database.]

**What I learned:** [Your own reflections.]

**Questions I should be able to answer in an interview:** why a guarded `UPDATE` beats read-then-write; what `READ COMMITTED` does when two transactions update the same row; why cancellation restores seats only for the winner of the status transition; why `ON DELETE RESTRICT`; why Decimal and not float; why the JWT role is re-checked against the database; how the tests prove no overselling (and what the mutation check showed).

---

## Deployment

Prepared but **not performed**. Nothing here has been deployed, and no credentials are committed.

**Database:** any managed PostgreSQL (Render, Neon, Supabase...). Use its connection string as `DATABASE_URL`.

**Backend on Render (Web Service, root directory `backend`):**
- Build: `npm ci && npx prisma generate && npm run build`
- Start: `npx prisma migrate deploy && npm start`
- Health check path: `/api/health`
- Environment: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` (generate a new one), `CORS_ORIGINS=https://your-frontend.vercel.app`, optionally `AUTH_RATE_LIMIT_MAX`
- Create the first admin once from the Render shell: set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` temporarily and run `npm run seed` (it also adds sample events; delete them if unwanted), then remove those variables.

**Frontend on Vercel (root directory `frontend`):**
- Framework: Vite; build `npm run build`; output `dist`
- Environment: `VITE_API_URL=https://your-api.onrender.com/api`
- `frontend/vercel.json` already rewrites all routes to `index.html` for the single-page app.

The API sets `trust proxy` in production so rate limiting sees real client IPs behind Render's proxy.

## CI

`.github/workflows/ci.yml` runs on every push and pull request. Backend job: PostgreSQL 16 service container with throwaway credentials, `npm ci`, `prisma generate`, type-check, ESLint, Prettier, **`prisma migrate deploy`** against a clean database, tests, build. Frontend job: type-check, ESLint, Prettier, tests, build. Failures are fixed, not skipped.
