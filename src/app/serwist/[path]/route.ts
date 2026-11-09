import { spawnSync } from "node:child_process";
import { createSerwistRoute } from "@serwist/turbopack";

// Versions the precached offline page per commit (falls back to a random id with no git).
const revision =
  spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim() ||
  crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    additionalPrecacheEntries: [{ url: "/~offline", revision }],
    swSrc: "src/app/sw.ts",
    useNativeEsbuild: true,
    // iPhone launch images: each device needs only its own, so don't precache all ten.
    manifestTransforms: [
      async (entries) => ({
        manifest: entries.filter((e) => !e.url.includes("splash/apple-splash-")),
        warnings: [],
      }),
    ],
  },
);
