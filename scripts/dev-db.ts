/**
 * Local development MongoDB (single-node replica set, so transactions work).
 * Data is kept in ./.mongo-data between runs.
 *
 *   npm run db
 *
 * Use MongoDB Atlas instead by setting MONGODB_URI in .env.local and not running this.
 */
import { mkdirSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";

const dbPath = ".mongo-data";
mkdirSync(dbPath, { recursive: true });

async function main() {
  const replSet = await MongoMemoryReplSet.create({
    replSet: { name: "rs0", count: 1, storageEngine: "wiredTiger" },
    instanceOpts: [{ port: 27017, dbPath }],
  });

  console.log(`MongoDB replica set ready: ${replSet.getUri("carsurf")}`);
  console.log("Press Ctrl+C to stop.");

  const stop = async () => {
    await replSet.stop({ doCleanup: false });
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
