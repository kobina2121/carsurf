/**
 * Creates (or promotes) the admin account from ADMIN_EMAIL / ADMIN_PASSWORD.
 *
 *   npm run create-admin
 *
 * There is no public admin sign-up; this is how the first admin is made.
 */
import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth";

export async function ensureAdmin(email: string, password: string, name = "CarSurf Admin") {
  const client = new MongoClient(process.env.MONGODB_URI!);
  try {
    const users = client.db().collection("user");
    let user = await users.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Goes through Better Auth so the password is hashed and the account record is created.
      await auth.api.signUpEmail({ body: { name, email, password } });
      user = await users.findOne({ email: email.toLowerCase() });
    }
    // Trusted script: set the role directly (in the app, roles change via the admin plugin).
    await users.updateOne({ _id: user!._id }, { $set: { role: "admin", banned: false } });
    return user!._id.toString();
  } finally {
    await client.close();
  }
}

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local first.");
  }
  await ensureAdmin(email, password);
  console.log(`Admin ready: ${email}`);
  process.exit(0);
}

if (process.argv[1]?.endsWith("create-admin.ts")) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
