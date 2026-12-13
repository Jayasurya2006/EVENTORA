# EVENTORA

> **Every Event. One Seamless Experience.**

EVENTORA is a full-stack event ticket booking platform where people can discover events, check live seat availability, book tickets, and keep each ticket as an **Event Passport** containing a unique booking reference and QR code. Administrators can manage the event catalogue and monitor bookings through a dedicated back office.

Built for the **Incubyte Software Craftsperson Apprentice Assessment**.

**Live Application:** https://eventora-gilt-gamma.vercel.app

**Backend API:** https://eventora-backend-41q8.onrender.com

**GitHub Repository:** https://github.com/Jayasurya2006/EVENTORA

![Landing page](Eventora%20SS/Upcoming%20events.png)

---

## Contents

1. Overview
2. Product Concept
3. Features
4. Technology Stack
5. Architecture
6. Folder Structure
7. Database Schema
8. Database Relationships
9. API Endpoints
10. Installation Requirements
11. Setup on Windows 11 + VS Code
12. Database Setup
13. Backend Setup
14. Frontend Setup
15. Running the Application
16. Environment Configuration
17. Running Tests
18. TDD Workflow
19. Concurrency Handling
20. Security Decisions
21. Screenshots
22. Known Limitations
23. Future Improvements
24. My AI Usage
25. Deployment
26. CI Pipeline

---

## 1. Overview

EVENTORA is designed to make event discovery and ticket booking simple, transparent and reliable.

| Part | Description |
|---|---|
| `backend/` | Node.js, TypeScript, Express REST API, Prisma ORM and PostgreSQL |
| `frontend/` | React, TypeScript, Vite and Tailwind CSS single-page application |
| `docs/` | OpenAPI specification and test report |
| `prompts/` | AI development prompts and usage references; original conversation exports are not included |
| `.github/workflows/ci.yml` | GitHub Actions CI pipeline |

The application supports two primary roles:

- **Users:** Discover events, register, sign in, book tickets, view booking history and cancel eligible bookings.
- **Admins:** Manage events, monitor bookings, view revenue statistics and access the administrative dashboard.

---

## 2. Product Concept

Most ticket booking platforms make users navigate through multiple pages before finding the most important information: whether seats are still available.

EVENTORA puts seat availability first.

The public landing page follows a printed event programme design, featuring large date numerals, event details and remaining seat counts. It uses category-based generated cover artwork so the event catalogue looks consistent even without uploaded photography.

### Event Passport

Every confirmed booking generates a unique Event Passport containing:

- Event name and details.
- Booking reference.
- Number of tickets.
- Total ticket price.
- Booking date.
- Booking status.
- QR code encoding the unique booking reference.

For example:

`EVT-7K3M9Q2XPA`

Users can view and print their tickets. When a booking is cancelled, its status is updated and the ticket is no longer valid as a confirmed booking.

### Design Language

The application uses two distinct visual themes.

**Public application â€“ Night Theme**

- Navy background: `#0A1020`
- Bone-coloured text.
- Amber accent: `#FFB020`
- Sora headings.
- DM Sans body text.

**Admin application â€“ Paper Theme**

- Cool, light surfaces.
- Deep navy navigation rail.
- Teal accent.
- Dashboard-focused layouts.

Fonts are self-hosted through `@fontsource`, avoiding external Google Fonts requests.

---

## 3. Features

### Visitors and Users

- User registration and login using JWT authentication.
- Session restoration and expired-session handling.
- Browse upcoming events.
- Search events by name or venue.
- Filter by category, date and price.
- Sorting and pagination.
- URL-synchronised filters for shareable event views.
- Event details with live remaining seat availability.
- Ticket quantity selection and exact price calculation.
- Sold-out and event-started states.
- Ticket booking and Event Passport generation.
- QR code generation and ticket printing.
- Personal booking history.
- Upcoming, past and cancelled booking views.
- Booking cancellation with confirmation.

### Administrators

- Dedicated admin dashboard.
- Revenue overview.
- Tickets sold statistics.
- Upcoming event count.
- Registered member count.
- Revenue-by-event chart.
- Latest bookings.
- Create, update and delete events.
- Manage event details, ticket prices and seat counts.
- Add additional seats.
- Search events, including past events.
- View event-specific booking statistics.
- Server-side role-based access control.

---

## 4. Technology Stack

| Area | Technology |
|---|---|
| Runtime | Node.js 22 (compatible with Node.js >= 20.19) |
| Language | TypeScript 5 |
| Backend | Express 5 |
| Validation | Zod 4 |
| ORM | Prisma 6.19 |
| Database | PostgreSQL |
| Database Driver | `@prisma/adapter-pg` and `node-postgres` |
| Frontend | React 19 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| HTTP Client | Axios |
| Forms | React Hook Form and Zod |
| Server State | TanStack Query 5 |
| Icons | Lucide |
| Notifications | Sonner |
| Charts | Recharts |
| QR Generation | `qrcode.react` |
| Authentication | JWT and bcrypt |
| Security | Helmet, CORS and express-rate-limit |
| Logging | Pino |
| Backend Testing | Jest, ts-jest and Supertest |
| Frontend Testing | Jest, React Testing Library, jest-dom and user-event |
| Code Quality | ESLint 9, Prettier |
| CI/CD | GitHub Actions |
| Production Database | Neon PostgreSQL |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |

### Compatibility Adjustments

- ESLint is pinned to version 9 for compatibility.
- Prisma uses the client engine with the PostgreSQL driver adapter.
- Frontend tests include the required `@testing-library/dom` dependency and a `TextEncoder` polyfill.
- Frontend tests use Jest, with `import.meta.env` isolated through a configuration module.

---

## 5. Architecture

```text
React SPA
   |
   | HTTP / JSON
   v
Express Routes
   |
   v
Zod Validation
   |
   v
Controllers
   |
   v
Services
   |  Business Logic
   v
Repositories
   |  Database Access
   v
Prisma ORM
   |
   v
PostgreSQL
```

Cross-cutting middleware includes:

- Authentication.
- Role authorization.
- Request validation.
- Rate limiting.
- Centralised error handling.
- Not-found handling.

### Backend Responsibilities

- **Routes:** Define API endpoints and middleware.
- **Controllers:** Translate HTTP requests into service calls.
- **Services:** Implement business rules for booking, cancellation and event management.
- **Repositories:** Handle database operations through Prisma.
- **Validators:** Validate incoming data using Zod.
- **Middleware:** Handle authentication, authorization and common request processing.

A consistent JSON response structure is used for successful responses and errors. A centralised error handler prevents internal implementation details from being exposed in production.

### Frontend Responsibilities

- Pages compose reusable components.
- TanStack Query manages server state.
- React Router handles navigation.
- API communication is centralised in the service layer.
- Protected routes provide role-aware navigation, while the backend remains the actual security boundary.

---

## 6. Folder Structure

```text
EVENTORA/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ prisma/
â”‚   â”‚   â”œâ”€â”€ schema.prisma
â”‚   â”‚   â”œâ”€â”€ migrations/
â”‚   â”‚   â””â”€â”€ seed.ts
â”‚   â”œâ”€â”€ scripts/
â”‚   â”‚   â””â”€â”€ create-databases.sql
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â”œâ”€â”€ controllers/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”œâ”€â”€ repositories/
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â”œâ”€â”€ validators/
â”‚   â”‚   â”œâ”€â”€ utils/
â”‚   â”‚   â”œâ”€â”€ types/
â”‚   â”‚   â”œâ”€â”€ app.ts
â”‚   â”‚   â””â”€â”€ server.ts
â”‚   â””â”€â”€ tests/
â”‚       â”œâ”€â”€ unit/
â”‚       â”œâ”€â”€ integration/
â”‚       â””â”€â”€ helpers/
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”‚   â”œâ”€â”€ common/
â”‚   â”‚   â”‚   â”œâ”€â”€ layout/
â”‚   â”‚   â”‚   â”œâ”€â”€ events/
â”‚   â”‚   â”‚   â”œâ”€â”€ bookings/
â”‚   â”‚   â”‚   â””â”€â”€ admin/
â”‚   â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ layouts/
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”œâ”€â”€ context/
â”‚   â”‚   â”œâ”€â”€ hooks/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”œâ”€â”€ types/
â”‚   â”‚   â”œâ”€â”€ utils/
â”‚   â”‚   â”œâ”€â”€ styles/
â”‚   â”‚   â””â”€â”€ main.tsx
â”‚   â””â”€â”€ tests/
â”‚
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ openapi.yaml
â”‚   â””â”€â”€ TEST-REPORT.md
â”‚
â”œâ”€â”€ prompts/
â”œâ”€â”€ Screenshots/
â”œâ”€â”€ .github/
â”‚   â””â”€â”€ workflows/
â”‚       â””â”€â”€ ci.yml
â”œâ”€â”€ .vscode/
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

---

## 7. Database Schema

EVENTORA uses three primary PostgreSQL tables.

### Users

| Column | Description |
|---|---|
| `id` | UUID primary key |
| `fullName` | User's full name |
| `email` | Unique email address |
| `passwordHash` | bcrypt password hash |
| `role` | USER or ADMIN |
| `createdAt` | Creation timestamp |
| `updatedAt` | Last update timestamp |

### Events

| Column | Description |
|---|---|
| `id` | UUID primary key |
| `eventCode` | Unique event identifier |
| `name` | Event name |
| `description` | Event description |
| `venue` | Event location |
| `category` | Event category |
| `imageUrl` | Optional image URL |
| `eventDateTime` | Event date and time |
| `ticketPrice` | Decimal(10,2) |
| `totalSeats` | Total ticket capacity |
| `availableSeats` | Remaining seats |
| `createdAt` | Creation timestamp |
| `updatedAt` | Last update timestamp |

### Bookings

| Column | Description |
|---|---|
| `id` | UUID primary key |
| `bookingReference` | Unique booking reference |
| `userId` | User foreign key |
| `eventId` | Event foreign key |
| `tickets` | Number of tickets |
| `unitPriceAtBooking` | Ticket price at booking time |
| `totalPrice` | Total booking price |
| `bookingDate` | Booking timestamp |
| `status` | CONFIRMED or CANCELLED |
| `cancelledAt` | Optional cancellation timestamp |
| `createdAt` | Creation timestamp |
| `updatedAt` | Last update timestamp |

### Database Constraints and Indexes

Indexes are created for frequently accessed fields, including event date, category, venue, user ID, event ID and booking status.

Unique constraints protect:

- User email.
- Event code.
- Booking reference.

Database CHECK constraints enforce:

- `availableSeats >= 0`
- `availableSeats <= totalSeats`
- `totalSeats >= 0`
- `ticketPrice >= 0`
- `tickets >= 1`
- `totalPrice >= 0`

### Money Handling

Money is stored as PostgreSQL Decimal and handled using `Prisma.Decimal` in the backend.

The API returns decimal strings, while the browser uses integer paise for exact calculations.

This avoids floating-point precision errors in financial calculations.

---

## 8. Database Relationships

- One user can have multiple bookings.
- One event can have multiple bookings.
- Each booking belongs to exactly one user and one event.

Both booking foreign keys use `ON DELETE RESTRICT`.

This ensures that an event with booking history cannot be deleted, even when all its bookings are cancelled. This prevents booking records from becoming orphaned.

Events without booking records can be deleted.

---

## 9. API Endpoints

Base URL:

```text
http://localhost:4000/api
```

Production API:

```text
https://eventora-backend-41q8.onrender.com/api
```

Full API documentation is available in [`docs/openapi.yaml`](docs/openapi.yaml).

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health check |
| POST | `/auth/register` | Public | Register user |
| POST | `/auth/login` | Public | User login |
| GET | `/auth/me` | Bearer | Current user |
| GET | `/events` | Optional | Browse and filter events |
| GET | `/events/search?q=` | Optional | Search events |
| GET | `/events/:id` | Public | Event details |
| POST | `/events` | ADMIN | Create event |
| PUT | `/events/:id` | ADMIN | Update event |
| DELETE | `/events/:id` | ADMIN | Delete event |
| POST | `/events/:id/add-seats` | ADMIN | Add seats |
| GET | `/events/:id/stats` | ADMIN | Event statistics |
| POST | `/events/:id/book` | USER | Book tickets |
| GET | `/bookings/me` | Bearer | View own bookings |
| GET | `/bookings/:id` | Owner/Admin | View booking |
| POST | `/bookings/:id/cancel` | Owner | Cancel booking |
| GET | `/admin/overview` | ADMIN | Dashboard overview |

### Response and Error Handling

The API uses consistent response envelopes.

Important HTTP status codes:

- `200` â€“ Successful request.
- `201` â€“ Resource created.
- `204` â€“ Successful deletion.
- `400` â€“ Validation failure.
- `401` â€“ Missing, invalid or expired authentication.
- `403` â€“ Insufficient permissions.
- `404` â€“ Resource not found.
- `409` â€“ Business conflict, such as insufficient seats or duplicate booking state.
- `429` â€“ Rate limit exceeded.
- `500` â€“ Internal server error.

Validation failures consistently use HTTP `400`; the application does not use `422`.

---

## 10. Installation Requirements

- Node.js 22 LTS (compatible with Node.js >= 20.19).
- npm 10 or later.
- PostgreSQL 16 (PostgreSQL 15 or later should work).
- Git.
- Visual Studio Code.
- Internet connection for package installation.

---

## 11. Setup on Windows 11 + VS Code

All commands below use PowerShell.

### 11.1 Install Required Tools

1. Install Node.js from https://nodejs.org.
2. Install Git from https://git-scm.com.
3. Install PostgreSQL from https://www.postgresql.org/download/windows/.
4. Install VS Code from https://code.visualstudio.com/.

Check the installations:

```powershell
node -v
npm -v
git --version
```

If PowerShell blocks npm scripts, run:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### 11.2 Clone the Repository

```powershell
git clone https://github.com/Jayasurya2006/EVENTORA.git

cd EVENTORA

code .
```

### 11.3 Create Local Databases

Open SQL Shell (psql), log in as the PostgreSQL administrator and execute the SQL statements in:

```text
backend/scripts/create-databases.sql
```

Replace `CHANGE_ME` with your chosen database password before executing.

The script creates:

- `eventora_dev`
- `eventora_test`
- `eventora` database role

The test runner is configured to use a separate test database.

---

## 12. Database Setup

Navigate to the backend:

```powershell
cd backend
```

Install dependencies:

```powershell
npm install
```

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with your local database credentials.

Example configuration:

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=postgresql://eventora:YOUR_PASSWORD@localhost:5432/eventora_dev
TEST_DATABASE_URL=postgresql://eventora:YOUR_PASSWORD@localhost:5432/eventora_test

JWT_SECRET=YOUR_GENERATED_SECRET
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=12
AUTH_RATE_LIMIT_MAX=30

CORS_ORIGINS=http://localhost:5173

SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD

LOG_LEVEL=info
```

Generate a secure JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

If your database password contains special characters such as `@`, `:`, `/`, `#` or `?`, URL-encode them before using them in the connection string.

Generate Prisma Client:

```powershell
npx prisma generate
```

Apply migrations:

```powershell
npx prisma migrate deploy
```

Insert the initial admin and sample events:

```powershell
npm run seed
```

The seed operation is idempotent. It creates the initial administrator when missing and adds sample events without overwriting existing live data.

---

## 13. Backend Setup

From the `backend` directory:

```powershell
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
```

Start the development server:

```powershell
npm run dev
```

Backend URL:

```text
http://localhost:4000
```

Health check:

```text
http://localhost:4000/api/health
```

---

## 14. Frontend Setup

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

During local development, Vite proxies `/api` requests to the backend.

No additional frontend environment file is required for the standard local setup.

---

## 15. Running the Application

Use two terminals.

**Terminal 1 â€“ Backend**

```powershell
cd backend
npm run dev
```

**Terminal 2 â€“ Frontend**

```powershell
cd frontend
npm run dev
```

Open:

```text
http://localhost:5173
```

Register a normal user account to explore event booking.

Use the administrator account configured through the seed environment variables to access the admin dashboard at `/admin`.

---

## 16. Environment Configuration

### Backend

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend port |
| `DATABASE_URL` | PostgreSQL connection string |
| `TEST_DATABASE_URL` | Separate test database |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiration |
| `BCRYPT_ROUNDS` | Password hashing cost |
| `AUTH_RATE_LIMIT_MAX` | Authentication rate limit |
| `CORS_ORIGINS` | Allowed browser origins |
| `SEED_ADMIN_EMAIL` | Initial admin email |
| `SEED_ADMIN_PASSWORD` | Initial admin password |
| `LOG_LEVEL` | Logging level |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL for production |

Never commit `.env` files or production credentials to GitHub.

---

## 17. Running Tests

PostgreSQL must be running and `TEST_DATABASE_URL` must point to the dedicated test database.

Run backend tests:

```powershell
cd backend
npm test
```

Recorded backend test results:

- 125 tests.
- 11 test suites.

Run frontend tests:

```powershell
cd frontend
npm test
```

Recorded frontend test results:

- 55 tests.
- 7 test suites.

The project also includes commands for:

```powershell
npm run typecheck
npm run lint
npm run format:check
npm run build
```

See [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md) for the recorded test report.

### Backend Test Coverage

- Registration and login.
- Duplicate emails.
- Password validation.
- JWT authentication.
- Expired and invalid tokens.
- Role-based authorization.
- Event creation and updates.
- Duplicate event codes.
- Search, filtering and pagination.
- Event deletion policy.
- Atomic seat additions.
- Ticket booking.
- Insufficient seat handling.
- Booking history.
- Ownership checks.
- Cancellation.
- Seat restoration.
- Concurrent bookings.
- Admin statistics.
- Database constraints.
- Seed behaviour.

### Frontend Test Coverage

- Form validation and submission.
- API error handling.
- Role-based redirects.
- Event rendering.
- Event filtering and URL synchronisation.
- Ticket quantity and price calculations.
- Duplicate submission prevention.
- Sold-out and started event states.
- Cancellation confirmation.
- Admin-only controls.
- Event Passport and QR rendering.
- Expired-token handling.

---

## 18. TDD Workflow

The backend followed a test-first approach based on the Red-Green-Refactor cycle.

1. Write a test for the expected behaviour.
2. Run the test and confirm that it fails.
3. Implement the minimum code required.
4. Run the test again.
5. Refactor while keeping the tests passing.

The Git history records development milestones for authentication, event management, booking, cancellation, concurrency and statistics.

### Honest Testing Notes

- Database integrity tests were committed alongside the schema rather than as a separate red commit.
- Frontend tests were written after the components. They were subsequently used to identify bugs and introduce regression tests.
- Browser testing revealed issues that unit tests did not initially catch, including routing and post-login redirect problems.

The recorded test results and development history are documented in the repository.

---

## 19. Concurrency Handling

A major challenge in a ticket booking application is preventing two users from booking the same remaining seat.

For example, imagine that an event has only one ticket left and two users try to book it simultaneously.

A simple read-check-update approach can allow both requests to see the same available seat, resulting in overselling.

EVENTORA uses a guarded atomic database update inside a Prisma transaction.

### Booking Process

The application performs a guarded update:

```sql
UPDATE events
SET "availableSeats" = "availableSeats" - $n
WHERE id = $id
  AND "availableSeats" >= $n
  AND "eventDateTime" > now();
```

PostgreSQL handles the row-level write lock.

If another request attempts to update the same event row, it waits for the first transaction. After the first transaction completes, PostgreSQL evaluates the condition against the updated row.

This prevents two requests from claiming the same remaining seats.

### Transaction Steps

1. Check and reserve available seats using an atomic update.
2. If no row is updated, determine whether the event is missing, started or has insufficient seats.
3. Read the current ticket price and create the booking.
4. Commit both changes together.

If an operation fails, the transaction rolls back, including the seat reduction.

### Cancellation

Cancellation uses a guarded state transition.

Only a booking that is:

- Owned by the requesting user.
- Currently confirmed.
- Associated with an event that has not started.

can be cancelled.

Only the request that successfully changes the booking status restores the seats.

This prevents repeated cancellation requests from restoring seats multiple times.

### Concurrency Tests

The integration tests cover:

- 30 simultaneous booking requests for 10 seats.
- Two users competing for the final seat.
- Mixed ticket quantities.
- Multiple cancellation requests for one booking.
- Interleaved bookings and cancellations.

The tests verify that confirmed bookings never exceed event capacity and that seats are restored exactly once.

---

## 20. Security Decisions

### Password Security

- Passwords are hashed using bcrypt.
- Password hashes are never returned to clients.
- Login responses use the same error message for incorrect email and password.
- Password comparison is performed even when the email is unknown.

### Authentication

- JWT uses HS256.
- Secrets are loaded from environment variables.
- Tokens contain the user ID, role and expiration.
- Expired tokens are handled separately from other authentication errors.

### Authorization

- User roles are not accepted from registration requests.
- New registrations receive the USER role.
- Authentication middleware reloads the user from the database.
- Admin endpoints require server-side ADMIN authorization.
- Booking access checks enforce ownership.

### Other Security Measures

- Zod validates request data.
- Helmet provides security headers.
- CORS uses an allow-list.
- Authentication endpoints are rate-limited.
- Request body size is limited.
- Prisma uses parameterised queries.
- Production errors do not expose stack traces or database details.
- Logs redact sensitive request fields.
- Environment files are excluded from Git.

### Frontend Security Consideration

JWT tokens are currently stored in `localStorage`. This is a known trade-off because injected scripts could access them. An httpOnly cookie-based authentication system with CSRF protection would be a stronger future improvement.

---

## 21. Screenshots

The repository includes screenshots of EVENTORA's main user, booking, mobile and admin workflows.

| Screenshot | Description |
|---|---|
| `Screenshots/Booking seats.png` | Ticket seat selection and booking |
| `Screenshots/Cancelled ticket.png` | Cancelled ticket |
| `Screenshots/Create Account.png` | User registration |
| `Screenshots/Create event details - Admin.png` | Admin event details |
| `Screenshots/Create New event - Admin.png` | Admin event creation |
| `Screenshots/Dashboard.png` | User dashboard |
| `Screenshots/Edit event details - Admin.png` | Admin event editing |
| `Screenshots/Event recommendation.png` | Event recommendations |
| `Screenshots/Filter.png` | Event filtering |
| `Screenshots/Mobile Dashboard.png` | Mobile dashboard |
| `Screenshots/Mobile Event details.png` | Mobile event details |
| `Screenshots/Mobile Filters.png` | Mobile filters |
| `Screenshots/My Tickets.png` | User booking history |
| `Screenshots/Overview - Admin.png` | Admin overview |
| `Screenshots/Revenue graph - Admin.png` | Admin revenue analytics |
| `Screenshots/Sample Booking.png` | Sample booking |
| `Screenshots/Sample event pass.png` | Event Passport |
| `Screenshots/Theme of the event.png` | Event theme |
| `Screenshots/Ticket cancellation.png` | Ticket cancellation |
| `Screenshots/Upcoming events.png` | Upcoming events |
| `Screenshots/User sign in.png` | User login |

---
---

## 22. Known Limitations

1. No integrated payment gateway. Booking confirmation is immediate.
2. Email confirmations are not implemented.
3. Seats are reserved only when booking is confirmed; there are no temporary seat holds.
4. JWT tokens are stored in `localStorage`.
5. Events with booking history cannot be deleted.
6. There is no event archive or soft-delete functionality.
7. Administrators cannot promote users through the UI.
8. The booking UI allows up to 10 tickets per booking, while the API allows up to 100.
9. Event dates are displayed in the viewer's local timezone.
10. The application currently supports INR only.
11. Event images are supplied through URLs or generated artwork; direct image uploads are not supported.
12. The main JavaScript bundle is approximately 600 KB, with admin pages and charts loaded lazily.
13. Frontend tests were written after the components rather than using a strict test-first process.
14. Render's free backend instance can spin down after inactivity, so the first request after an idle period may take longer.

---

## 23. Future Improvements

Potential improvements include:

- Payment gateway integration with idempotency keys.
- Email and booking notifications.
- Temporary seat reservations.
- Waiting lists for sold-out events.
- Interactive seat maps.
- httpOnly cookie-based authentication.
- Refresh token management.
- Event archiving and soft deletion.
- Admin role-management interface.
- Direct event image uploads.
- Multi-language and multi-currency support.
- QR ticket scanning for event entry.
- Expanded end-to-end tests in CI.
- OpenAPI documentation served directly from the API.

---

## 24. My AI Usage

### AI Tools Used

I used **Claude (Anthropic)** and **ChatGPT (OpenAI)** as AI-assisted development tools throughout the development of EVENTORA.

The purpose of using these tools was to improve development efficiency, explore implementation approaches, understand unfamiliar technical concepts, and complete the project within the available assessment timeline.

### Why I Used AI Assistance

The assessment had a limited development timeline. At the same time, I had placement training classes until 8 PM, and due to my commute, I usually reached home around 11 PM.

Balancing placement preparation and this project was challenging. Rather than compromising on the project requirements, I decided to use AI tools as development assistants to work more efficiently and make better use of my available time.

AI assistance helped accelerate development, but I did not consider AI output automatically correct or treat it as a replacement for understanding the application.

### How I Used AI Tools

#### Claude (Anthropic)

Claude was used extensively during implementation. It assisted with:

- Breaking down requirements and planning the application architecture.
- Exploring database design and Prisma schema implementation.
- Developing backend APIs, services, validation and authentication workflows.
- Building frontend pages, components and user interactions.
- Suggesting test cases and helping investigate test failures.
- Reviewing implementation approaches and assisting with debugging.

#### ChatGPT (OpenAI)

I also used ChatGPT as a technical learning and troubleshooting assistant. It helped me with:

- Understanding code, architecture and technical decisions.
- Debugging errors and investigating unexpected behaviour.
- Understanding database configuration and deployment.
- Troubleshooting GitHub, Render, Neon and Vercel setup.
- Understanding production issues and verifying the deployment workflow.
- Improving technical explanations and documentation.

### My Involvement and Contributions

AI tools provided substantial implementation assistance, including code generation. However, completing the project involved more than generating code.

I actively worked on configuring the development environment, setting up PostgreSQL, managing the GitHub repository, configuring the production database with Neon, deploying the backend through Render and the frontend through Vercel, and resolving deployment and integration issues.

I also tested the application locally and in production. I verified important workflows, including:

- User registration and login.
- Event discovery and filtering.
- Ticket booking and seat availability.
- Booking cancellation and seat restoration.
- Event Passport and booking history.
- Admin dashboard and event management.

When issues occurred, I used debugging tools, terminal output, application logs and AI-assisted explanations to investigate the causes, understand possible fixes and verify the results.

I understand that using AI-generated code does not remove my responsibility for the quality, correctness, security and maintainability of the submitted application.

### What I Learned

Working with AI tools helped me understand how to use them effectively as development assistants rather than relying on them blindly.

I learned the importance of:

- Understanding generated code before accepting it.
- Validating suggestions instead of assuming they are correct.
- Debugging issues systematically.
- Testing application behaviour after implementation changes.
- Understanding database transactions, authentication, authorization and deployment.
- Taking responsibility for the final application, even when AI assists with implementation.

### Final Note

AI assistance played a significant role in helping me complete EVENTORA within a challenging timeline. However, the tools were used to support my development process, learning, debugging and problem-solving â€” not to replace my responsibility as the developer.

This project was also a learning experience in using AI responsibly and efficiently while maintaining ownership of the final result.

I am prepared to explain the application's architecture, important implementation decisions, testing approach and deployment process.

---

## 25. Deployment

EVENTORA is deployed using three services.

### Deployment Architecture

```text
                   USERS
                     |
                     v
             Vercel Frontend
                     |
                     | HTTPS / REST API
                     v
              Render Backend
                     |
                     | Prisma / PostgreSQL
                     v
               Neon Database
```

### Live URLs

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://eventora-gilt-gamma.vercel.app |
| Backend | Render | https://eventora-backend-41q8.onrender.com |
| Database | Neon | Managed PostgreSQL |

### Database â€“ Neon

- Created a managed PostgreSQL database using Neon.
- Configured the production database connection through the Render environment.
- Applied Prisma migrations.
- Executed the seed script.
- Verified database connectivity through the deployed API.

### Backend â€“ Render

**Service:** `eventora-backend`

**Root directory:**

```text
backend
```

**Build command:**

```bash
npm install --include=dev && npx prisma generate && npx prisma migrate deploy && npm run build && npm run seed
```

**Start command:**

```bash
npm start
```

Important environment variables:

```text
NODE_ENV=production
DATABASE_URL=<Neon connection string>
JWT_SECRET=<production secret>
PORT=10000
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=12
AUTH_RATE_LIMIT_MAX=30
CORS_ORIGINS=https://eventora-gilt-gamma.vercel.app
LOG_LEVEL=info
```

The initial administrator credentials are configured through deployment environment variables and are not committed to the repository.

### Frontend â€“ Vercel

**Project:** `eventora`

**Root directory:**

```text
frontend
```

**Framework:** Vite

**Environment variable:**

```text
VITE_API_URL=https://eventora-backend-41q8.onrender.com/api
```

The Vercel deployment uses the frontend build output from `dist`.

The frontend's SPA rewrite configuration supports direct navigation to application routes.

### Production Health Check

The backend health endpoint is:

https://eventora-backend-41q8.onrender.com/api/health

A successful response has the following structure:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "uptime": 25.428177084
  }
}
```

The exact uptime value changes between requests.

### Deployment Verification

After deployment, I verified:

- Frontend accessibility through Vercel.
- Backend health through Render.
- Database connectivity with Neon.
- Production user registration and login.
- Frontend-to-backend communication.
- CORS configuration between the deployed services.

**Note:** Render's free instance may spin down after inactivity. The first request after a period of inactivity may take longer to respond.

No production credentials or private connection strings are included in this repository.

---

## 26. CI Pipeline

GitHub Actions runs the project's CI workflow on pushes and pull requests.

The workflow includes:

### Backend

- Install dependencies.
- Generate Prisma Client.
- Type-check.
- Run ESLint.
- Check formatting.
- Apply database migrations against a clean PostgreSQL service.
- Run backend tests.
- Build the backend.

### Frontend

- Install dependencies.
- Type-check.
- Run ESLint.
- Check formatting.
- Run frontend tests.
- Build the frontend.

The CI pipeline helps identify errors before changes are merged into the main branch.

---

## Project Summary

EVENTORA demonstrates a full-stack event booking workflow with a focus on reliable seat management, transactional database operations, role-based access control, testing and production deployment.

The project combines a React frontend, TypeScript and Express backend, PostgreSQL database, Prisma ORM, automated tests and cloud deployment.

**Project:** EVENTORA
**Assessment:** Incubyte Software Craftsperson Apprentice
**Repository:** https://github.com/Jayasurya2006/EVENTORA
**Live Application:** https://eventora-gilt-gamma.vercel.app

> **Every Event. One Seamless Experience.**
