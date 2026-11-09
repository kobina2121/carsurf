import { expect, test } from "@playwright/test";
import { adminCredentials, e2eEmail, logIn, signUp, skipIntro } from "./helpers";

test.beforeEach(async ({ page }) => skipIntro(page));

test("admin adds a company and a car that renters can see", async ({ page }, info) => {
  const { email, password } = adminCredentials();
  const name = `E2E Rentals ${info.project.name} ${Date.now()}`;
  await logIn(page, email, password, "/admin");

  await page.goto("/admin/companies/new");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Street address").fill("1 Test Way, Testville");
  await page.getByLabel("City").fill("Testville");
  await page.getByRole("button", { name: "Add company" }).click();
  await expect(page.getByText("Company saved.")).toBeVisible();

  await page.getByRole("link", { name: "Add car" }).click();
  await page.getByLabel("Make").fill("E2E");
  await page.getByLabel("Model").fill("Roadster");
  await page.getByLabel("Type").selectOption("coupe");
  await page.getByLabel("Price per day (USD)").fill("55");
  await page.getByRole("button", { name: "Add car" }).click();
  await expect(page.getByText("Car saved.")).toBeVisible();

  // Public site: the company and its car are listed.
  await page.goto("/cars?location=Testville");
  await expect(page.getByText("E2E Roadster").first()).toBeVisible();
});

test("renters can't open the admin panel", async ({ page }) => {
  await signUp(page, "E2E Nosy", e2eEmail("nosy"));
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
});

test("company application is approved into an inactive company", async ({ page }) => {
  const company = `E2E Apply ${Date.now()}`;
  await page.goto("/list-your-company");
  await page.getByLabel("Company name").fill(company);
  await page.getByLabel("Your name").fill("E2E Applicant");
  await page.getByLabel("Email").fill(e2eEmail("apply"));
  await page.getByLabel("Phone").fill("+1 555 0199");
  await page.getByLabel("City").fill("Testville");
  await page.getByLabel("Number of cars").fill("4");
  await page.getByLabel("Street address").fill("2 Test Way");
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByText("Thanks, we've got your application")).toBeVisible();

  const { email, password } = adminCredentials();
  await logIn(page, email, password, "/admin/applications");
  await page.getByText(company).click();
  await page.getByRole("button", { name: /Approve/ }).click();
  await expect(page.getByText(/Application approved/)).toBeVisible();
  await expect(page.locator("select#status")).toHaveValue("inactive");
});
