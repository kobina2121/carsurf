/**
 * Local development MongoDB (single-node replica set, so transactions work).
 * Data is kept in ./.mongo-data between runs.
 *
 *   npm run db
 *
 * Runs the mongod binary that mongodb-memory-server downloads (no Docker or
 * Homebrew needed) and initiates the replica set only on the very first run, so
 * restarting over existing data just works.
 *
 * Use MongoDB Atlas instead by setting MONGODB_URI in .env.local and not running this.
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { MongoBinary } from "mongodb-memory-server";
import { MongoClient } from "mongodb";

const dbPath = ".mongo-data";
const port = 27017;
const replSet = "rs0";

async function waitForServer(client: MongoClient) {
  for (let i = 0; i < 60; i++) {
    try {
      await client.connect();
      await client.db("admin").command({ ping: 1 });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("mongod did not start in time");
}

async function main() {
  mkdirSync(dbPath, { recursive: true });
  const binary = await MongoBinary.getPath();

  const mongod = spawn(
    binary,
    ["--replSet", replSet, "--dbpath", dbPath, "--port", String(port), "--bind_ip", "127.0.0.1"],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  mongod.on("exit", (code) => {
    console.log(`mongod exited (${code ?? 0})`);
    process.exit(code ?? 0);
  });

  // directConnection: talk to this one node even before the replica set exists.
  const client = new MongoClient(`mongodb://127.0.0.1:${port}/?directConnection=true`);
  await waitForServer(client);

  const status = await client
    .db("admin")
    .command({ replSetGetStatus: 1 })
    .catch(() => null);
  if (!status) {
    await client.db("admin").command({
      replSetInitiate: { _id: replSet, members: [{ _id: 0, host: `127.0.0.1:${port}` }] },
    });
    console.log("Replica set initiated (first run).");
  }

  // Wait until this node is primary and accepting writes.
  for (let i = 0; i < 60; i++) {
    const hello = await client.db("admin").command({ hello: 1 });
    if (hello.isWritablePrimary) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  await client.close();

  console.log(
    `MongoDB replica set ready: mongodb://127.0.0.1:${port}/carsurf?replicaSet=${replSet}`,
  );
  console.log("Press Ctrl+C to stop.");

  const stop = () => mongod.kill("SIGINT");
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
