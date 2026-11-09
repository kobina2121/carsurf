import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to .env.local (see .env.example).");
}

// Better Auth uses the native driver; the app's own models use Mongoose (src/lib/db).
// The client connects lazily and is reused across hot reloads.
const globalForAuth = globalThis as typeof globalThis & { _authMongoClient?: MongoClient };
const client = (globalForAuth._authMongoClient ??= new MongoClient(uri));

/** True when Google sign-in is configured (the login and sign-up pages show the button). */
export const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  appName: "CarSurf",
  database: mongodbAdapter(client.db(), {
    // Passing the client enables transactions (needs a replica set: Atlas, or `npm run db`).
    client,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Password reset needs an email provider; added in a later phase (see ROADMAP.md).
  },
  // "Continue with Google" for sign-in and sign-up. Off until both env vars are set.
  // Google Cloud → Credentials → OAuth client (Web), redirect URI:
  //   {BETTER_AUTH_URL}/api/auth/callback/google
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          prompt: "select_account",
        },
      }
    : {},
  account: {
    // Someone who signed up with email can later "Continue with Google" with the same
    // (Google-verified) address and land in the same account.
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh expiry once a day
  },
  rateLimit: {
    // Stored in MongoDB so limits hold across serverless instances. Off in dev by default.
    // The e2e test server (E2E_TESTING=1) turns it off; never on a Vercel production deploy.
    ...(process.env.E2E_TESTING === "1" && process.env.VERCEL_ENV !== "production"
      ? { enabled: false }
      : {}),
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 5 },
    },
  },
  plugins: [
    // Roles: "user" (renter, the default) and "admin". Banning a user revokes their sessions.
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
      bannedUserMessage: "This account has been disabled. Contact CarSurf support.",
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
