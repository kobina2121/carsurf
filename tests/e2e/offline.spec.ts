import { expect, test } from "@playwright/test";
import { e2eEmail, futureDates, signUp, skipIntro } from "./helpers";

test("a booking opens without a connection", async ({ page, context }, info) => {
  test.skip(info.project.name === "mobile", "covered on desktop");
  await skipIntro(page);
  await signUp(page, "E2E Offline", e2eEmail("offline"));

  // Wait for the service worker to control the page.
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  const dates = futureDates(150);
  await page.goto(`/cars?location=Denver&pickup=${dates.pickup}&return=${dates.return}`);
  await page.locator('a[href^="/cars/"]').first().click();
  await page.getByRole("button", { name: /^Book for \$/ }).click();
  await expect(page).toHaveURL(/\/bookings\/[a-f0-9]{24}/);
  const bookingUrl = page.url().split("?")[0]!;
  const reference = (await page
    .getByText(/^CS-[A-Z0-9]{6}$/)
    .first()
    .textContent())!;

  // Opening My bookings saves upcoming bookings for offline use.
  await page.goto("/bookings");
  await expect(page.getByText(/saved on this device/)).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(async (url) => {
        const cache = await caches.open("carsurf-private");
        return !!(await cache.match(url));
      }, bookingUrl),
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto(bookingUrl);
  await expect(page.getByText(reference)).toBeVisible();
  await expect(page.getByText(/You're offline/).first()).toBeVisible();
  await context.setOffline(false);
});
