import { expect, type Page } from "@playwright/test";

export const DEMO_PASSWORD = "e2e-test-password-1";

/** Unique e2e email; teardown deletes every user whose email starts with "e2e+". */
export function e2eEmail(tag: string) {
  return `e2e+${tag}-${Date.now()}-${Math.floor(Math.random() * 1e4)}@example.com`;
}

/** A free-looking window far in the future so tests don't collide with seed data. */
export function futureDates(offsetDays: number) {
  const base = new Date();
  base.setUTCDate(base.getUTCDate() + 200 + offsetDays);
  const pickup = base.toISOString().slice(0, 10);
  base.setUTCDate(base.getUTCDate() + 3);
  return { pickup, return: base.toISOString().slice(0, 10) };
}

/** Skip the first-launch intro overlay. */
export async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("carsurf:onboarded", "1");
      localStorage.setItem("carsurf:install-dismissed", String(Date.now()));
    } catch {}
  });
}

export async function signUp(page: Page, name: string, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/");
}

export async function logIn(page: Page, email: string, password: string, next = "/") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(next);
}

export function adminCredentials() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local");
  return { email, password };
}
