import { expect, test } from "@playwright/test";

test("seals an incident packet and opens the receipt feed", async ({ page }) => {
  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "Assemble the packet, then seal it." })).toBeVisible();
  await expect(page.getByText("Checking Tatum RPC").or(page.getByText(/checkpoint \d/)).first()).toBeVisible();

  await page.getByRole("button", { name: /Seal 3 evidence items/ }).click();
  await expect(page.getByText("Packet sealed")).toBeVisible({ timeout: 30000 });
  await expect(page.getByText("Blob id", { exact: true })).toBeVisible();
  await expect(page.getByText("Checkpoint", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Open receipt" }).click();
  await expect(page.getByText("Public receipt")).toBeVisible();
  await expect(page.getByText("Evidence manifest")).toBeVisible({ timeout: 30000 });

  await page.goto("/app/feed");
  await expect(page.getByRole("heading", { name: "Locally saved proof packets" })).toBeVisible();
  await expect(page.getByText("Warehouse coolant leak, west loading bay")).toBeVisible();
});
