# CarSurf

A car rental marketplace, built as a Progressive Web App. Renters browse rental companies, pick a car and book it; admins manage companies, cars, applications, bookings and renters. See [ROADMAP.md](ROADMAP.md) for the plan.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · MongoDB + Mongoose · Better Auth · Serwist (service worker)

## Getting started

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local   # then fill in BETTER_AUTH_SECRET and ADMIN_PASSWORD
```

Start a local MongoDB (a single-node replica set, so transactions work; data is kept in `.mongo-data/`):

```bash
npm run db
```

Or point `MONGODB_URI` in `.env.local` at a MongoDB Atlas cluster instead.

In another terminal, add the admin account and sample data, then run the app:

```bash
npm run seed
npm run dev
```

Open http://localhost:3000. Sample renters (`demo@carsurf.app` with no bookings yet, plus `maya@example.com`, `jordan@example.com`, `sam@example.com`) use the password `carsurf-demo-1`. The admin logs in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`.

### Test sign-up account

Used when recording the sign-up demo on the iOS Simulator (created through the sign-up form, not the seed):
`jamie.test@example.com` / `carsurf-test-2026`. Delete it from the database to repeat the sign-up flow.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (service worker off) |
| `npm run build && npm start` | Production build, with the service worker on (use this to test the PWA) |
| `npm run db` | Local MongoDB replica set on port 27017 |
| `npm run seed` | Admin + sample data (`-- --reset` clears the catalog first; never on production) |
| `npm run create-admin` | Create or promote the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` |
| `npm run icons` | Regenerate the app icons and logo from `scripts/generate-icons.mjs` |
| `npm run typecheck` / `npm run lint` | Type and lint checks |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright, desktop + mobile). Needs `npm run db` and `npm run build` first; starts its own server on port 3100 and removes its test data |
| `npm run test:booking` / `npm run test:status` | Double-booking and booking-status rule checks against the dev database |

## Project layout

```
src/
  app/
    (site)/          public site + renter pages (home, login, signup, bookings, account)
    admin/           admin panel (every page goes through requireAdmin)
    api/auth/        Better Auth route handler
    serwist/, sw.ts  service worker
    manifest.ts      PWA manifest
  components/        UI primitives, layout, catalog cards
  lib/
    auth/            Better Auth config, client, and session helpers (getCurrentUser/requireAdmin)
    db/              Mongoose connection and models
    data/            cached catalog queries
  proxy.ts           redirects logged-out users away from /admin, /bookings, /account
scripts/             dev database, seed, create-admin, icon generator
public/brand/        logo mark (SVG)
```

## Deploying

See [DEPLOY.md](DEPLOY.md) (Vercel + MongoDB Atlas + Vercel Blob).

## Google sign-in

"Continue with Google" appears on the login and sign-up pages once `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set in `.env.local`:

1. Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID (type: Web application).
2. Authorized redirect URI: `http://localhost:3000/api/auth/callback/google` (add your production URL's `/api/auth/callback/google` later).
3. Copy the client ID and secret into `.env.local`, then rebuild/restart.

New Google users get a renter account automatically; an existing email account is linked when the same address signs in with Google.

## Notes

- **Auth:** Better Auth owns the `user`, `session`, `account`, `verification` and `rateLimit` collections. Change users through `auth.api` (roles and bans via the admin plugin), not by writing to those collections.
- **Next.js 16 + Cache Components:** anything that reads the session or does a live database read must sit inside `<Suspense>`; live reads call `await connection()` first. Catalog reads use `"use cache"` with cache tags (`CATALOG_TAGS`), so admin edits must call `updateTag`/`revalidateTag`.
- **PWA:** caching rules are in `src/app/sw.ts`. `/admin`, `/account` and `/api/auth` are never cached; booking pages are saved for offline use and cleared on log in/out. New versions show a "New version available" prompt. To test the service worker, use `npm run build && npm start` (it's off in `npm run dev`). If `npm run db` ever fails, delete `.mongo-data/` to start with an empty database.
