import { config as loadEnv } from "dotenv";
import { MongoClient } from "mongodb";

/** Removes everything the e2e tests created. */
export default async function teardown() {
  loadEnv({ path: ".env.local", quiet: true });
  const uri = process.env.MONGODB_URI;
  if (!uri) return;
  const client = new MongoClient(uri);
  try {
    const db = client.db();
    const users = await db
      .collection("user")
      .find({ email: /^e2e\+/ })
      .toArray();
    const ids = users.map((u) => u._id);
    const companies = await db.collection("companies").find({ name: /^E2E / }).toArray();
    const companyIds = companies.map((c) => c._id);
    await Promise.all([
      db
        .collection("bookings")
        .deleteMany({ $or: [{ userId: { $in: ids } }, { companyId: { $in: companyIds } }] }),
      db.collection("reviews").deleteMany({ userId: { $in: ids } }),
      db.collection("session").deleteMany({ userId: { $in: ids } }),
      db.collection("account").deleteMany({ userId: { $in: ids } }),
      db.collection("cars").deleteMany({ companyId: { $in: companyIds } }),
      db.collection("companyapplications").deleteMany({ companyName: /^E2E / }),
    ]);
    await db.collection("companies").deleteMany({ _id: { $in: companyIds } });
    await db.collection("user").deleteMany({ _id: { $in: ids } });
  } finally {
    await client.close();
  }
}
