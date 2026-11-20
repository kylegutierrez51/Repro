import { test, expect } from "@playwright/test";

test("reviews recorded evidence and summary", async ({ page }) => {
  await page.goto("/sessions/0012");
  await expect(page.getByRole("heading", { name: "Review recording", exact: true })).toBeVisible();
  await expect(page.getByText("Session #0012", { exact: true })).toBeVisible();
  const events = page.getByRole("list", { name: "Recorded events" });
  await expect(events.getByRole("listitem")).toHaveCount(4);
  for (const text of ["Clicked Add to Cart", "Navigated to /checkout", "Selected Canada", "Cart count changed to 0"])
    await expect(events).toContainText(text);
  const summary = page.getByRole("region", { name: "Recording summary" });
  for (const text of ["4 events", "1 page visited", "0 browser exceptions"])
    await expect(summary).toContainText(text);
  await expect(page.getByLabel("Bug title", { exact: true })).toHaveValue("Cart resets on country change");
  await page.screenshot({ path: test.info().outputPath("desktop.png"), fullPage: true });
});

test("edits a report and opens the generated test preview", async ({ page }) => {
  await page.goto("/sessions/0012");
  await page.getByLabel("Bug title", { exact: true }).fill("Cart clears after changing shipping country");
  await page.getByLabel("What went wrong?", { exact: true }).fill("Changing to Canada removes the tote.");
  await page.getByLabel("Expected behavior", { exact: true }).fill("Keep the tote in the cart.");
  await expect(page.getByText(/no AI request is made/)).toBeVisible();
  await page.getByRole("button", { name: "Generate AI Test", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/0012\/test$/);
  await expect(page.getByRole("heading", { name: "Generated test", exact: true })).toBeVisible();
});

test("rejects whitespace-only report fields", async ({ page }) => {
  await page.goto("/sessions/0012");
  for (const label of ["Bug title", "What went wrong?", "Expected behavior"]) {
    const field = page.getByLabel(label, { exact: true });
    const original = await field.inputValue();
    await field.fill("   ");
    await page.getByRole("button", { name: "Generate AI Test", exact: true }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("Complete all three bug details before generating a test.");
    await expect(field).toBeFocused();
    await field.fill(original);
  }
});

test("supports mobile review and return navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/sessions/review-42");
  await expect(page.getByText("Session #review-42", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("button", { name: "Generate AI Test", exact: true })).toBeVisible();
  const back = page.getByRole("link", { name: "Back to Recording", exact: true });
  await back.focus();
  await expect(back).toBeFocused();
  await page.screenshot({ path: test.info().outputPath("mobile.png"), fullPage: true });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/sessions\/new$/);
});
