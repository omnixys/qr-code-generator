import { expect, test } from "@playwright/test";

test("premium platform surface renders and designer updates", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Auric" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /launch studio/i })).toBeVisible();

  await page.getByRole("link", { name: /launch studio/i }).first().click();
  await expect(page.getByRole("heading", { name: /designer-grade QR/i })).toBeVisible();

  await page.getByRole("tab", { name: "AI" }).click();
  await page.getByRole("button", { name: /generate style/i }).click();
  await expect(page.getByLabel("QR code preview")).toBeVisible();
});
