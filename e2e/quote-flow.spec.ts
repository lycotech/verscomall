import { test, expect } from "@playwright/test";
import { loginAsAdmin, uniqueSuffix } from "./helpers";

test("admin disables payment on a product and a customer can request a quote", async ({ page }) => {
  const slug = `e2e-quote-${uniqueSuffix()}`;
  const name = `E2E Quote Product ${uniqueSuffix()}`;

  await loginAsAdmin(page);

  await page.goto("/admin/products/new");
  await page.locator("#product-name").fill(name);
  await page.locator("#product-slug").fill(slug);
  await page.locator("#product-description").fill("An e2e test product with payment disabled.");
  await page.getByLabel("Enable online payment").uncheck();
  await page.locator("#product-stock").fill("0");
  await page.locator("#product-status").selectOption("ACTIVE");
  await page.getByRole("button", { name: "Create product" }).click();

  await page.waitForURL("**/admin/products");

  await page.goto(`/products/${slug}`);
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByText("Pricing available on request")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toHaveCount(0);

  await page.getByPlaceholder("Your name").fill("E2E Quote Requester");
  await page.getByPlaceholder("Phone number").fill("08033334444");
  await page.getByPlaceholder("Email address").fill("e2e-quote@example.com");
  await page.getByPlaceholder("Quantity (optional)").fill("3");
  await page.getByPlaceholder(/Anything else/).fill("Needed within two weeks.");
  await page.getByRole("button", { name: "Request a quote" }).click();

  await expect(page.getByText(/we've received your request/i)).toBeVisible({ timeout: 10_000 });

  await page.goto("/admin/quotes");
  const row = page.getByRole("row").filter({ hasText: name });
  await expect(row).toBeVisible();
  await expect(row.getByText("e2e-quote@example.com")).toBeVisible();
});
