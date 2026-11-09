# CarSurf Roadmap

CarSurf is a car rental marketplace, built as a **Progressive Web App (PWA)**. Renters browse rental companies, pick one, look at its cars and book a car inside CarSurf. They can install it on their phone's home screen like an app. Admins (the CarSurf owner) manage companies, cars, applications, bookings and renters. Rental companies have no dashboard of their own. They apply through a public "List your company" form, and an admin approves the application and manages their cars.

**v1 scope:** renter browsing and booking, plus the admin panel, as an installable PWA. Payment is a placeholder ("Pay at pickup"), and the code is set up so a payment provider can be added later.

---

## Phase overview

| # | Phase | Outcome | Size |
|---|-------|---------|------|
| 0 | Decisions & setup | Stack confirmed, repo created, MongoDB Atlas dev + prod databases | S |
| 1 | Foundation | App skeleton, data models, seed data, auth with roles, installable PWA shell | M |
| 2 | Admin: catalog | Admins can create companies and cars with photos | M |
| 3 | Public browsing & search | Home, companies list, company page, car page, filters | L |
| 4 | Booking flow | Renters can book a car with no double-booking | M |
| 5 | Booking management | My Bookings for renters; booking admin for admins | M |
| 6 | Applications, reviews, renters, dashboard | The rest of the v1 admin panel, plus reviews | M |
| 7 | PWA: offline, install, updates | Works with poor signal, install prompt, update prompt | M |
| 8 | Polish & launch | Mobile/a11y/perf pass, tests, deploy to production | M |
| — | After v1 | Payments, push notifications, emails, maps, etc. (see backlog) | — |

Phase 2 comes before the public pages so that real data goes in through the same code admins will use. Seed data lets Phases 2 and 3 run in parallel if needed.

The PWA basics (manifest, icons, service worker, mobile app shell) go in Phase 1, so every page is built mobile-first and installable from the start. Phase 7 adds offline support and the install/update experience once the real pages exist.

---

## Phase 0: Decisions & setup

**Tech decisions (proposed defaults, confirm before Phase 1):**

| Area | Recommendation | Why |
|------|----------------|-----|
| Framework | Next.js (App Router) + TypeScript, Server Components + Server Actions | Specified; Server Actions keep forms simple |
| Styling | Tailwind CSS + shadcn/ui components | Fast to build clean, accessible UI |
| Database | **MongoDB Atlas** (replica set) | Your choice. Atlas clusters are replica sets, which booking needs for multi-document transactions. |
| ODM | **Mongoose** | Schemas, validation, indexes and transactions in one place; the most widely used option |
| Auth | **Better Auth** (email + password, admin plugin for roles and banning, MongoDB adapter) | Built-in sign-up, password hashing, sessions stored in MongoDB (a banned renter is logged out at once), rate limiting, and admin APIs for listing, banning and changing roles of users |
| Image uploads | **Vercel Blob** (or UploadThing / Cloudinary) | Direct uploads from the browser; store only the URL in MongoDB |
| PWA | **Serwist** (`@serwist/next`) for the service worker, Next.js `app/manifest.ts` for the manifest | Serwist is the maintained successor to `next-pwa`. Check its Turbopack support at setup; the fallback is a hand-written service worker as in the Next.js PWA guide. |
| Validation | Zod (shared by forms and server actions) | One schema runs on both client and server |
| Hosting | Vercel + MongoDB Atlas | HTTPS by default, which PWAs require |
| Dates | `date-fns` | Day counts and date ranges |

**Setup tasks**
- [ ] Rename the project folder to remove the trailing space (`carsurf ` → `carsurf`) and delete the empty duplicate folder. Trailing spaces in paths break some tooling.
- [x] `git init` (GitHub repo still to create)
- [ ] MongoDB Atlas: a `carsurf-dev` database for development and a `carsurf` database on a production cluster; database users with least privilege; allow Vercel's IPs (or use Atlas's Vercel integration)
- [ ] Create a Vercel project and set env vars (`MONGODB_URI`, auth secret, blob token)
- [x] App name, icon and brand colour: logo mark redrawn as vector from the CarSurf logo; blue #0A5BD9 + navy #0B1C3D; Poppins for the wordmark and headings

**Product decisions to confirm (v1 defaults in bold):**
- Pickup/return location: **each company has one location; pickup and return are at that location.** (Multi-branch companies come later.)
- New booking status: **`pending` until an admin confirms it.** (Option: auto-confirm for a faster flow.)
- Day count: **`returnDate − pickupDate` in calendar days, minimum 1.** Dates only, no pickup times in v1.
- Renter cancellation: **allowed while `pending` or `confirmed` and before the pickup date.**
- Completion: **an admin marks a booking `completed`.** (Later: auto-complete after the return date.)
- Currency: **one currency, stored as integer cents.**
- Offline: **renters can view pages they've already opened and their bookings offline; booking and cancelling need a connection.**

---

## Phase 1: Foundation ✅ (done 2026-11-09, except password reset)

- [x] Scaffold Next.js + TypeScript + Tailwind + ESLint/Prettier
- [x] MongoDB connection helper that reuses one client across serverless invocations (cached on `global`)
- [x] Mongoose models and indexes (see data model below)
- [x] Seed script: 8 companies, 35 cars, 1 admin, 3 renters, bookings and reviews (cars have no photos yet; placeholders shown until uploads in Phase 2)
- [x] Auth with **Better Auth**:
  - `src/lib/auth` config: email + password, MongoDB adapter (with transactions), admin plugin, `nextCookies` plugin
  - Route handler at `app/api/auth/[...all]/route.ts`
  - Roles: `user` (renter, the default) and `admin`. Disabling a renter = banning them with the admin plugin, which also ends their sessions.
  - Rate limiting stored in MongoDB, stricter on sign-in and sign-up
  - One server-side helper (`getCurrentUser` / `requireAdmin`) that validates the session on every request
  - Custom login and sign-up pages
  - ⏳ Password reset: needs an email provider such as Resend (moved to later in v1)
- [x] Route protection: `proxy.ts` (Next.js 16's renamed middleware) redirects to login when there's no session cookie for `/admin/*`, `/bookings/*` and `/account/*`; the real role checks run in each page and Server Action
- [x] First admin is created by the seed script or a CLI script. There is no public admin sign-up.
- [x] Layouts: public layout (header, footer) and a separate admin layout (sidebar)
- [x] **PWA shell:**
  - `app/manifest.ts`: name, short name, `display: standalone`, start URL, theme/background colours, icons (192, 512, maskable)
  - iOS: `apple-touch-icon`, `apple-mobile-web-app-*` meta tags, `viewport-fit=cover`
  - Mobile app shell: bottom tab bar on phones (Home, Search, Bookings, Account), safe-area padding (`env(safe-area-inset-*)`)
  - Register a basic service worker (precache static assets, offline fallback page)
- [x] Shared UI: buttons, inputs, cards, badges, empty states, skeletons
- [x] Splash screen, first-launch intro slides (/welcome), iPhone launch images
- [x] "Continue with Google" sign-in/sign-up (needs Google OAuth keys in .env)
- [x] My Bookings list (Upcoming / Past / Cancelled) and Account page; cancelling is still Phase 5
- [x] Date range fields with live total (native date inputs); toasts not needed so far

**Done when:** a renter can sign up and log in, an admin can reach `/admin`, a renter is blocked from `/admin`, the seeded data is in MongoDB, and Chrome shows CarSurf as installable.

---

## Phase 2: Admin catalog management ✅ (done 2026-11-09)

- [x] Image upload component (drag & drop, preview, size/type limits) wired to blob storage
- [x] Companies: list (search, status filter), create, edit, deactivate/delete
  - Fields: name, slug, logo, description, address, city, phone, email, website, status (active/inactive), featured
  - Deleting a company that has bookings → soft-delete or block; inactive companies are hidden from the public site
- [x] Cars: list per company and across all companies, create, edit, remove
  - Fields: make, model, year, type (sedan, SUV, hatchback, van, truck, convertible, coupe, …), transmission (automatic/manual), seats, price per day, description, photos (multiple, sortable), available toggle, featured
  - Removing a car with future bookings → block, or require cancelling those bookings first

**Notes:** uploads go to Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, otherwise to `./.uploads` (local only). Images are re-encoded to WebP with sharp. Companies with any bookings can't be deleted (deactivate instead); cars with upcoming pending/confirmed bookings can't be deleted (mark unavailable instead). Images uploaded but never saved are not cleaned up yet.

**Done when:** an admin can build out a company and its fleet with photos entirely through the UI.

---

## Phase 3: Public browsing & search ✅ (done 2026-11-09)

- [x] **Home:** hero with search bar (location + pickup/return dates), featured companies, featured cars, "How it works" (search → choose → book → pay at pickup)
- [x] **Companies list** (`/companies`): cards with logo, name, location, rating, short description; filter by location, sort by rating/name
- [x] **Car search** (`/cars`): filter by location, dates, price range, type, transmission, seats. When dates are set, show only cars free for those dates (exclude cars with an overlapping `pending`/`confirmed` booking).
- [x] **Company page** (`/companies/[slug]`): details, contact info, rating + reviews, all available cars (with the same filters)
- [x] **Car page** (`/cars/[id]`): photo gallery, specs, price per day, availability calendar (booked dates greyed out), company info card, booking form
- [x] Filters live in the URL query string, so results are shareable and the back button works
- [x] Pagination or "load more"; loading skeletons; empty states
- [x] SEO basics: metadata, Open Graph images, readable slugs

**Notes:** search results and car pages are cached for minutes and tagged `bookings`, so Phase 4 must call `updateTag("bookings")` after creating or cancelling a booking. Location search matches company city/address text. The car page shows prices, the availability calendar and a live total; the Book button is disabled until Phase 4.

**Done when:** a logged-out visitor can search by location and dates and land on a car that is actually available.

---

## Phase 4: Booking flow ✅ (done 2026-11-09)

Goal: as few steps as possible. **Car page → (log in if needed) → confirm → confirmation page.**

- [x] Booking form on the car page: pickup/return dates (booked dates disabled) and location (prefilled with the company location). It shows the live total: `price per day × days`. A sticky "Book" bar on phones.
- [x] Not logged in → log in or sign up, then return to the same car with the dates kept
- [x] Server Action `createBooking` (see Booking rules for the transaction):
  - validates dates (pickup ≥ today, return > pickup) and that the car and company are active
  - recomputes the price on the server (never trusts the client)
  - inserts with status `pending` and payment method `pay_at_pickup`
  - if the dates were taken in the meantime, shows "These dates were just booked, pick other dates"
- [x] When offline, the Book button is disabled with a "You're offline" message. Bookings are never queued offline, because availability may change before the connection returns.
- [x] **Confirmation page** (`/bookings/[id]`): booking reference, car, company, dates, location, total, "Pay at pickup" note, status
- [x] Payment abstraction: `paymentMethod` + `paymentStatus` fields and a small `payments` module whose only v1 method is `pay_at_pickup`

**Notes:** booking logic lives in `src/lib/bookings/create.ts` (transaction + `bookingVersion` bump + overlap check); the Server Action is `src/lib/actions/bookings.ts`. `npm run test:booking` fires 12 concurrent overlapping bookings and expects exactly one to succeed (passing). References look like `CS-EL3HF8` (no 0/O/1/I). Pickup may be "today" in any time zone.

**Done when:** two renters trying to book the same car for overlapping dates at the same moment end up with exactly one booking.

---

## Phase 5: Booking management ✅ (done 2026-11-09)

**Renter: My Bookings** (`/bookings`)
- [x] Tabs: Upcoming (pending + confirmed, pickup in the future), Past (completed, or the return date has passed), Cancelled
- [x] Cancel an upcoming booking (confirmation dialog, follows the cancellation rule)
- [x] "Leave a review" button on completed bookings (built in Phase 6)

**Admin: Bookings** (`/admin/bookings`)
- [x] Table of all bookings: filter by status, company, date range; search by renter or reference
- [x] Actions: confirm (pending → confirmed), cancel (with a reason), mark completed (confirmed → completed)
- [x] Booking detail view with renter contact info

**Notes:** rules live in `src/lib/bookings/status.ts` (`allowedActions` decides which buttons show; `transitionBooking` does a conditional update so concurrent clicks can't conflict). Renters can cancel pending/confirmed bookings before the pickup date; admins can complete a confirmed booking once its pickup date arrives. Bookings record `confirmedAt`, `completedAt`, `cancelledAt`, `cancelledBy` and the reason. `npm run test:status` checks 11 rules (passing).

**Status transitions (enforced on the server):**
```
pending ──confirm──▶ confirmed ──complete──▶ completed
   │                     │
   └──────cancel─────────┴──▶ cancelled
```

---

## Phase 6: Applications, reviews, renters, dashboard ✅ (done 2026-11-09)

- [x] **"List your company" form** (`/list-your-company`): company name, contact name, email, phone, city, address, fleet size, description, optional logo. Spam protection (honeypot + rate limit). Thank-you page.
- [x] **Admin: Applications:** list pending/approved/rejected; approve → creates an inactive company prefilled from the application, for the admin to finish and activate; reject with a note
- [x] **Reviews:** one review (1–5 stars + comment) per completed booking, by that booking's renter. The company's average rating and review count update in the same transaction. Admins can hide abusive reviews.
- [x] **Admin: Renters:** list/search, view a renter's bookings, disable/enable an account
- [x] **Admin: Dashboard** (MongoDB aggregation pipelines): total companies (active/inactive), cars, bookings by status, revenue (sum of completed bookings, plus the value of confirmed upcoming ones), pending applications count, recent bookings

---

**Notes:** the public form has no logo upload (uploads are admin-only); admins add the logo after approving. Spam protection is a honeypot field plus 3 applications per email per day. Disabling a renter uses Better Auth's ban (signs them out everywhere). Hidden reviews are excluded from the company rating.

## Phase 7: PWA: offline, install, updates ✅ (done 2026-11-09)

**Caching strategy (service worker):**

| What | Strategy | Notes |
|------|----------|-------|
| App shell, JS, CSS, fonts | Precache / cache-first | Versioned per deploy |
| Car photos and company logos | Stale-while-revalidate | Capped (e.g. 200 entries, 30 days) so storage doesn't grow forever |
| Public pages (home, companies, cars) | Network-first, fall back to cache | Recently viewed pages open offline |
| My Bookings and booking details | Network-first, fall back to cache | A renter at the rental desk with no signal can still show their booking reference |
| Admin pages, auth, all form submissions | Network-only, never cached | Avoids stale admin data and cached private data |

**Tasks**
- [x] Offline fallback page and an "You're offline" banner across the app
- [x] Clear cached private data (bookings) on logout
- [x] Install experience: custom "Install CarSurf" button on Android/desktop (`beforeinstallprompt`); "Add to Home Screen" instructions on iOS Safari; don't show it again once installed or dismissed
- [x] Update flow: when a new version is deployed, show "New version available, Reload"
- [x] Standalone-mode details: no browser back button, so every page needs its own back navigation; external links open in the browser
- [x] Check installability and the service worker in Chrome DevTools → Application, and test on a real Android phone and iPhone

**Done when:** the app installs on Android and iOS, opens offline to recently viewed pages and the renter's bookings, and picks up new deploys with an update prompt.

---

**Notes:** caching rules live in `src/app/sw.ts`. Upcoming booking pages are downloaded in the background when My bookings opens (`SaveForOffline`), so they open without signal even if never viewed. Saved bookings and page caches are cleared on log in and log out; redirects (logged out) are never saved. New versions wait for "Reload" (skipWaiting off) and the app checks for updates when it returns to the foreground. Tested: offline booking page, offline car page, offline fallback, update prompt in Chrome and iOS Safari, iPhone install card. Android's one-tap install couldn't be tested here (no Android device); it uses the standard `beforeinstallprompt` event.

## Phase 8: Polish & launch

- [x] Mobile pass on every page (filters in a bottom sheet, touch targets ≥ 44px)
- [x] Accessibility pass: keyboard navigation, focus states, labels, contrast
- [x] Performance: `next/image` for all photos, MongoDB indexes checked with `explain()`, caching for public pages
- [x] Error pages (404/500), form error states, logging
- [x] Tests:
  - unit: price and day calculation, status transitions, date validation
  - integration: concurrent overlapping bookings are rejected (against a test database, or `mongodb-memory-server` in replica-set mode, which transactions need)
  - e2e (Playwright): search → book → cancel; admin creates company + car; application → approve; offline view of a booking
- [ ] Atlas: backups on, alerts on, production database user separate from development
- [ ] Deploy to Vercel, connect the domain, create the production admin, add launch content

**Done when:** the full renter journey and the admin journey work on a phone in production, including from the installed app.

---

**Status (2026-11-09):** code side done. Error pages (404, site/admin errors, global), optimized images (`next/image`, AVIF/WebP), security headers, skip links and focus outlines, unit tests (29, Vitest), end-to-end tests (Playwright, desktop + mobile: booking, double booking, cancel, admin catalog, applications, offline, axe accessibility), GitHub Actions CI. **Still to do:** create the MongoDB Atlas cluster and Vercel project, add the domain, create the production admin. Step-by-step in [DEPLOY.md](DEPLOY.md).

## Data model (v1, MongoDB collections)

```
user               _id, name, email (unique), emailVerified, image,
                   role: "user"|"admin", banned, banReason, banExpires, createdAt, updatedAt
                   ← owned by Better Auth (as are session, account, verification, rateLimit);
                     the app reads it with a Mongoose model and changes it only via auth.api

companies          _id, slug (unique), name, logoUrl, description, address, city,
                   phone, email, website, status: "active"|"inactive", featured,
                   ratingAvg, ratingCount, createdAt, updatedAt

companyApplications
                   _id, companyName, contactName, email, phone, city, address,
                   fleetSize, description, logoUrl, status: "pending"|"approved"|"rejected",
                   adminNote, reviewedBy (→ users), reviewedAt, companyId (→ companies), createdAt

cars               _id, companyId (→ companies), make, model, year, type, transmission,
                   seats, pricePerDayCents, description, isAvailable, featured,
                   photos: [{ url, order }]          ← embedded, not a separate collection
                   bookingVersion                    ← bumped by every booking transaction
                   createdAt, updatedAt

bookings           _id, reference (short, unique), carId, userId, companyId,
                   pickupDate, returnDate,            ← stored as UTC midnight dates
                   pickupLocation, returnLocation, days,
                   pricePerDayCents (snapshot), totalCents,
                   carSnapshot: { make, model, year, photoUrl },  ← keeps history readable
                   companySnapshot: { name, slug },                   if a car is later edited
                   status: "pending"|"confirmed"|"cancelled"|"completed",
                   paymentMethod: "pay_at_pickup", paymentStatus: "unpaid"|"paid",
                   cancelReason, cancelledAt, createdAt, updatedAt

reviews            _id, bookingId (unique), userId, companyId,
                   rating 1–5, comment, hidden, createdAt
```

**Indexes:**
- `companies.slug` unique, `bookings.reference` unique, `reviews.bookingId` unique
- `companies { status, city }`, `cars { companyId }`, `cars { type, transmission, seats, pricePerDayCents }`
- `bookings { carId, status, pickupDate, returnDate }` (overlap checks), `bookings { userId, pickupDate }` (My Bookings)

---

## Booking rules (how they're enforced)

MongoDB has no built-in "no overlapping date ranges" constraint, so overlaps are prevented with a transaction:

1. **No double-booking.** `createBooking` runs in a multi-document transaction:
   1. Increment `cars.bookingVersion` for the car. Two transactions writing the same car document conflict, so concurrent bookings for one car are forced to run one after the other (the loser retries automatically).
   2. Look for an overlapping booking on that car: `status ∈ {pending, confirmed}`, `pickupDate < newReturnDate` and `returnDate > newPickupDate`.
   3. If one exists, abort and tell the renter the dates were just taken. Otherwise insert the booking and commit.

   Bookings for different cars don't block each other. Ranges are half-open: a car returned on the 10th can be picked up by someone else on the 10th. Cancelled and completed bookings don't block dates.

   *Alternative considered:* one document per booked car-day with a unique index on `{carId, date}`. It's very robust but means writing and deleting many small documents per booking; the transaction approach is simpler for v1.
2. **Total price** = `pricePerDayCents × days`, computed on the server. The price per day is copied into the booking, so later price changes don't affect existing bookings.
3. **Statuses:** `pending`, `confirmed`, `cancelled`, `completed`, with only the transitions shown in Phase 5.

---

## Route map

```
Public                          Renter (logged in)        Admin (/admin, role=admin)
/                               /bookings                 /admin            dashboard
/companies                      /bookings/[id]            /admin/companies  (+ /new, /[id])
/companies/[slug]               /bookings/[id]/review     /admin/cars       (+ /new, /[id])
/cars                                                     /admin/applications
/cars/[id]                                                /admin/bookings
/list-your-company                                        /admin/users
/login   /signup   /offline
```

---

## After v1 (backlog)

- Online payments (Stripe) behind the existing `payments` module; deposits, refunds on cancellation
- **Push notifications** (Web Push): booking confirmed, pickup reminder, review reminder. Works on Android, and on iOS 16.4+ once the app is installed to the home screen.
- Transactional emails: booking received, confirmed, cancelled (Resend)
- Multiple pickup locations per company; different return location (one-way fees)
- Pickup/return times, minimum rental days, seasonal or weekend pricing, discounts
- Atlas Search for typo-tolerant search across companies and cars
- Map view of companies and cars
- Favourites/wishlist, recently viewed
- Auto-complete bookings after the return date (scheduled job)
- Company self-service portal (explicitly out of scope for v1)
- Multi-currency and multiple languages
- Analytics: conversion funnel, popular cars, revenue by company
