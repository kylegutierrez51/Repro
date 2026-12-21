import { test, expect } from "@playwright/test";

test("reviews the saved event order, timestamps and summary", async ({ page }) => {
  await page.goto("/sessions/example-1");
  await expect(page.getByRole("heading", { name: "Review recording", exact: true })).toBeVisible();
  await expect(page.getByText("Session #0001", { exact: true })).toBeVisible();
  const items = page.getByRole("list", { name: "Recorded events" }).getByRole("listitem");
  await expect(items).toHaveCount(3);
  await expect(items.nth(0)).toContainText("Opened product page");
  await expect(items.nth(1)).toContainText("Clicked Add to cart");
  await expect(items.nth(1).locator("time")).toHaveText("00:02");
  await expect(items.nth(2)).toContainText("Cart count changed");
  const summary = page.getByRole("region", { name: "Recording summary" });
  for (const text of ["3 events", "Duration 00:12", "1 observed change"])
    await expect(summary).toContainText(text);
  await expect(page.getByLabel("Bug title", { exact: true })).toHaveValue("Example 1");
  await page.screenshot({ path: test.info().outputPath("desktop.png"), fullPage: true });
});

test("saves a partial draft, reopens it from the dashboard and persists edits before preview", async ({ page }) => {
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Checkout" }).click();
  await page.getByLabel("Shipping country").selectOption("Australia");
  await page.getByRole("button", { name: "Stop & continue" }).click();
  await page.getByRole("button", { name: "Review recording" }).click();
  const title = page.getByLabel("Bug title", { exact: true });
  await expect(title).toHaveValue("");
  const reviewUrl = page.url();
  const events = page.getByRole("list", { name: "Recorded events" });
  await expect(events.getByRole("listitem")).toHaveCount(8);
  await expect(events).toContainText("Australia");
  await expect(events.getByRole("listitem").last()).toContainText(/2\s*→\s*0/);
  const original = await events.innerText();

  await title.fill("Two totes disappear");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toHaveText("Draft saved.");
  await page.reload();
  await expect(title).toHaveValue("Two totes disappear");
  await expect(page.getByLabel("What went wrong?")).toHaveValue("");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Dashboard" }).click();
  await page.getByRole("searchbox").fill("Two totes disappear");
  await page.getByRole("link", { name: /View Two totes disappear/ }).click();
  await expect(page).toHaveURL(reviewUrl);

  await title.fill("Cart clears for Australia");
  await page.getByLabel("What went wrong?").fill("Both totes disappear.");
  await page.getByLabel("Expected behavior", { exact: true }).fill("Keep both totes.");
  await page.getByRole("button", { name: "Generate AI Test" }).click();
  await expect(page).toHaveURL(reviewUrl + "/test");
  await expect(page.getByRole("heading", { name: "Generated test", exact: true })).toBeVisible();
  await page.goto(reviewUrl);
  await expect(title).toHaveValue("Cart clears for Australia");
  await expect(page.getByLabel("What went wrong?")).toHaveValue("Both totes disappear.");
  await expect(page.getByLabel("Expected behavior", { exact: true })).toHaveValue("Keep both totes.");
  expect(await events.innerText()).toBe(original);
});

test("rejects an empty draft and starts a fresh recording without changing the saved one", async ({ page }) => {
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("button", { name: "Stop & continue" }).click();
  await page.getByRole("button", { name: "Review recording" }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Enter at least one detail");
  const url = page.url();
  await page.getByRole("link", { name: "Start new recording" }).click();
  await expect(page.getByRole("button", { name: "Stop recording", exact: true })).toBeVisible();
  await expect(page.getByTestId("cart-count")).toHaveText("0");
  await page.goto(url);
  await expect(page.getByRole("list", { name: "Recorded events" }).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByLabel("Bug title")).toHaveValue("");
});

test("unknown IDs show a way back to the dashboard", async ({ page }) => {
  await page.goto("/sessions/missing-recording");
  await expect(page.getByRole("heading", { name: "Recording not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Return to dashboard" })).toHaveAttribute("href", "/dashboard");
  await expect(page.getByRole("button", { name: "Save draft" })).toHaveCount(0);
});

test("rejects whitespace-only report fields", async ({ page }) => {
  await page.goto("/sessions/example-1");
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
  await page.goto("/sessions/example-2");
  await expect(page.getByText("Session #0002", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("button", { name: "Generate AI Test", exact: true })).toBeVisible();
  const back = page.getByRole("link", { name: "Start new recording", exact: true });
  await back.focus();
  await expect(back).toBeFocused();
  await page.screenshot({ path: test.info().outputPath("mobile.png"), fullPage: true });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/sessions\/new$/);
});
