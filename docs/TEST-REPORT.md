# Test report

Generated 2026-12-12 from a **clean install** of the committed files (`npm ci`, fresh databases),
on Ubuntu 24.04, Node v22.23.5, PostgreSQL 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1).

## Summary

| Check | Result |
|---|---|
| Backend tests (Jest + Supertest, real PostgreSQL) | **125 passed / 125**, 11 suites |
| Frontend tests (Jest + React Testing Library) | **55 passed / 55**, 7 suites |
| TypeScript (`tsc --noEmit`), backend and frontend | pass |
| ESLint, backend and frontend | pass, 0 warnings |
| Prettier `--check`, backend and frontend | pass |
| Backend production build (`npm run build`) | pass (`dist/server.js`, booted with `NODE_ENV=production`) |
| Frontend production build (`npm run build`) | pass (main chunk about 602 KB, 189 KB gzip) |
| Migration SQL applied to a fresh database + seed | pass (13 events, 1 admin) |
| Browser end-to-end run (`e2e/smoke.py`, real Chromium) | 11 / 11 steps, 0 console errors |

## Backend suites
| Suite | Passed / Total | Time (s) |
|---|---|---|
| `tests/integration/auth.test.ts` | 19 / 19 | 1.2 |
| `tests/integration/bookings.test.ts` | 25 / 25 | 1.0 |
| `tests/integration/concurrency.test.ts` | 5 / 5 | 1.0 |
| `tests/integration/database.test.ts` | 8 / 8 | 0.2 |
| `tests/integration/events.test.ts` | 47 / 47 | 1.7 |
| `tests/integration/health.test.ts` | 2 / 2 | 0.1 |
| `tests/integration/seed.test.ts` | 4 / 4 | 0.3 |
| `tests/integration/stats.test.ts` | 5 / 5 | 0.7 |
| `tests/unit/authorize.test.ts` | 3 / 3 | 0.0 |
| `tests/unit/jwt.test.ts` | 4 / 4 | 0.0 |
| `tests/unit/password.test.ts` | 3 / 3 | 0.1 |

## Frontend suites
| Suite | Passed / Total | Time (s) |
|---|---|---|
| `tests/admin.test.tsx` | 10 / 10 | 1.4 |
| `tests/api.test.ts` | 5 / 5 | 0.1 |
| `tests/auth-pages.test.tsx` | 11 / 11 | 1.6 |
| `tests/booking-flow.test.tsx` | 9 / 9 | 0.5 |
| `tests/events.test.tsx` | 8 / 8 | 1.6 |
| `tests/my-bookings.test.tsx` | 7 / 7 | 0.3 |
| `tests/utils.test.ts` | 5 / 5 | 0.0 |

## Additional verification performed

- **Concurrency repeated:** `tests/integration/concurrency.test.ts` was run 5 times consecutively; all passed every time.
- **Mutation check:** removing the `availableSeats >= tickets` guard from the booking query made 4 of the 5 concurrency tests fail (so they detect overselling). The guard was restored.
- **Red before green:** every backend feature's tests were committed and run failing before its implementation (see `git log`).
- **Real-browser run:** register, search and filter, book, Event Passport, cancel with confirmation, admin login, create and delete event, role block, desktop and mobile layouts. This run found three defects that unit tests missed (fixed, two with regression tests).

## Not verified (please read)

- **Windows 11 / VS Code** was not available; the setup instructions are standard but untested there.
- **`prisma migrate deploy` / `migrate dev` with Prisma's native engine** could not run in the build sandbox (engine download blocked). The same migration SQL was applied by the test harness and by `psql`; the real CLI path is exercised by the CI workflow and by your first setup.
- The **GitHub Actions workflow** has not been executed (no GitHub access here).
- **Deployment** to Render/Vercel was not performed.

## Subsequent verification — 12 December 2026

The original clean-install test report above records the environment and limitations of that test run. The following checks were performed subsequently on the actual development and deployment environments:

- **Windows 11:** Project setup and local application execution verified using PowerShell and VS Code.
- **PostgreSQL:** Local database configuration, migrations, seeding and application integration verified.
- **Production database:** Neon PostgreSQL configured and event data synchronised successfully.
- **Backend deployment:** Render deployment completed; health endpoint verified successfully.
- **Frontend deployment:** Vercel deployment completed; live application, registration, login, event browsing and admin functionality manually verified.
- **Production integration:** Frontend-to-backend communication and event images verified on the deployed application.

These subsequent checks supplement, rather than replace, the original clean-install test results.
