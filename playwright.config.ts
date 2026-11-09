import { defineConfig, devices } from "@playwright/test";
import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local", quiet: true });

/**
 * End-to-end tests against the production build with the local dev database.
 *
 *   npm run db            (separate terminal)
 *   npm run build
 *   npm run test:e2e
 *
 * Test data uses e2e+… emails and "E2E" names and is removed afterwards.
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],
  globalTeardown: "./tests/e2e/teardown.ts",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        // Its own server on 3100 with login rate limits off (many sign-ups per minute).
        command: "npm run start -- --port 3100",
        url: "http://localhost:3100",
        env: { E2E_TESTING: "1", BETTER_AUTH_URL: "http://localhost:3100" },
        reuseExistingServer: false,
        timeout: 60_000,
      },
});
