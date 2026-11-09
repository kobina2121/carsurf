# Deploying CarSurf

Production setup: **Vercel** (the Next.js app) + **MongoDB Atlas** (database) + **Vercel Blob** (photos).
Allow about an hour the first time.

## 1. MongoDB Atlas

1. Create a project and a cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
   - **M0 (free)** works to start, but has **no backups**. Use **M10+** for real customers and turn on **Cloud Backup**.
   - Every Atlas cluster is a replica set, which CarSurf needs for booking transactions.
2. **Database Access** → add a user with *Read and write to any database*. Use a long generated password.
3. **Network Access** → add `0.0.0.0/0` (Vercel's IPs change), or use the [Atlas–Vercel integration](https://vercel.com/integrations/mongodbatlas).
4. **Connect → Drivers** → copy the `mongodb+srv://…` string and add the database name: `…mongodb.net/carsurf?retryWrites=true&w=majority`.
5. Optional: **Alerts** for connections, disk and slow queries.

## 2. Vercel

1. [vercel.com/new](https://vercel.com/new) → import `kobina2121/carsurf`. Framework: Next.js (detected).
2. **Storage → Blob** → create a store and connect it to the project (adds `BLOB_READ_WRITE_TOKEN`).
3. **Settings → Environment Variables** (Production, and Preview if you use it):

   | Variable | Value |
   |---|---|
   | `MONGODB_URI` | Atlas string from step 1 |
   | `BETTER_AUTH_URL` | `https://your-domain.com` (exact public URL, no trailing slash) |
   | `BETTER_AUTH_SECRET` | `openssl rand -base64 32` (new value, not the dev one) |
   | `BLOB_READ_WRITE_TOKEN` | added by the Blob store |
   | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | optional, see step 5 |

   Don't set `E2E_TESTING` in production.
4. Deploy. The build reads the database (the home page is pre-rendered), so Atlas must accept Vercel's connections before the first build.

## 3. First admin and data

From your computer, against the production database (the values stay on your machine):

```bash
MONGODB_URI="mongodb+srv://…/carsurf" BETTER_AUTH_URL="https://your-domain.com" \
BETTER_AUTH_SECRET="(same as Vercel)" ADMIN_EMAIL="you@yourcompany.com" ADMIN_PASSWORD="(strong password)" \
npx tsx scripts/create-admin.ts
```

Don't run `npm run seed` against production; add real companies and cars in `/admin`.

## 4. Domain

Vercel → **Settings → Domains** → add your domain and follow the DNS steps. HTTPS is automatic (needed for the PWA).
Update `BETTER_AUTH_URL` to the final domain and redeploy.

## 5. Google sign-in (optional)

Google Cloud Console → Credentials → your OAuth client → add the redirect URI
`https://your-domain.com/api/auth/callback/google`, then set the two env vars and redeploy.

## 6. After the first deploy

- [ ] Open the site on a phone, add it to the home screen, launch it (splash → intro → home)
- [ ] Sign up as a renter, book a car, cancel it
- [ ] In `/admin`, confirm a booking; add a company with a logo and a car with photos (checks Blob)
- [ ] Turn on airplane mode and open a saved booking
- [ ] Check Atlas backups and alerts

## Updating

Push to `main` → GitHub Actions runs lint, type checks, unit and end-to-end tests → Vercel deploys.
Installed apps show "New version available" and update when the user taps Reload.
