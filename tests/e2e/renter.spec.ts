import { expect, test } from "@playwright/test";
import { e2eEmail, futureDates, signUp, skipIntro } from "./helpers";

test.beforeEach(async ({ page }) => skipIntro(page));

test("renter signs up, searches, books and cancels a car", async ({ page }, info) => {
  const dates = futureDates(info.project.name === "mobile" ? 40 : 0);
  await signUp(page, "E2E Renter", e2eEmail("renter"));

  // Search San Diego for the dates; pick the first car.
  await page.goto(`/cars?location=San+Diego&pickup=${dates.pickup}&return=${dates.return}`);
  await expect(page.getByText(/cars? available/)).toBeVisible();
  await page.locator('a[href^="/cars/"]').first().click();
  await expect(page).toHaveURL(/\/cars\/[a-f0-9]{24}\?pickup=/);

  // Dates carried over; total shown; book.
  const book = page.getByRole("button", { name: /^Book for \$/ });
  await expect(book).toBeVisible();
  await book.click();

  await expect(page).toHaveURL(/\/bookings\/[a-f0-9]{24}\?new=1/);
  await expect(page.getByText("Booking request sent!")).toBeVisible();
  const reference = (await page
    .getByText(/^CS-[A-Z0-9]{6}$/)
    .first()
    .textContent())!;
  await expect(page.getByText("Awaiting confirmation").first()).toBeVisible();

  // It's in My bookings.
  await page.goto("/bookings");
  await expect(page.getByText(reference)).toBeVisible();

  // Cancel it.
  await page.getByText(reference).click();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();
  await expect(page.getByText(/^Cancelled/).first()).toBeVisible();
  await page.goto("/bookings?tab=cancelled");
  await expect(page.getByText(reference)).toBeVisible();
});

test("the same dates can't be booked twice", async ({ browser }, info) => {
  const dates = futureDates(info.project.name === "mobile" ? 90 : 60);
  const a = await browser.newPage();
  const b = await browser.newPage();
  await skipIntro(a);
  await skipIntro(b);
  await signUp(a, "E2E First", e2eEmail("first"));
  await signUp(b, "E2E Second", e2eEmail("second"));

  await a.goto(`/cars?location=Austin&pickup=${dates.pickup}&return=${dates.return}`);
  const href = await a.locator('a[href^="/cars/"]').first().getAttribute("href");
  // Both renters open the same car with the same dates before either books.
  await a.goto(href!);
  await b.goto(href!);
  await a.getByRole("button", { name: /^Book for \$/ }).click();
  await expect(a).toHaveURL(/\/bookings\/[a-f0-9]{24}/);

  await b.getByRole("button", { name: /^Book for \$/ }).click();
  await expect(b.getByText(/Someone just booked this car/)).toBeVisible();
  await a.close();
  await b.close();
});

test("logged-out visitors are sent to log in and come back with their dates", async ({ page }) => {
  const dates = futureDates(120);
  await page.goto(`/cars?pickup=${dates.pickup}&return=${dates.return}`);
  await page.locator('a[href^="/cars/"]').first().click();
  await page.getByRole("link", { name: "Log in to book" }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
  expect(decodeURIComponent(page.url())).toContain(`pickup=${dates.pickup}`);
});
