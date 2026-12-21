import { test, expect } from "@playwright/test";

test("renders a responsive recording workspace", async ({ page }) => {
  await page.goto("/sessions/new");
  await expect(page.getByRole("heading", { name: "New recording", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recorded events", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Stop recording", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart", exact: true })).toBeVisible();
  const demo = await page.getByRole("region", { name: "Demo application" }).boundingBox();
  const events = await page.getByRole("complementary", { name: "Recorded events" }).boundingBox();
  expect(events!.x).toBeGreaterThan(demo!.x);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Stop & continue", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("records the checkout cart regression", async ({ page }) => {
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await expect(page.getByRole("button", { name: "Cart (1)", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Checkout", exact: true }).click();
  await page.getByLabel("Shipping country").selectOption("Canada");
  await expect(page.getByRole("button", { name: "Cart (0)", exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Recorded events" })).toContainText("Changed shipping country");
  await expect(page.getByRole("list", { name: "Recorded events" })).toContainText("Cart count changed");
});

test("stops and resumes capturing without duplicating events", async ({ page }) => {
  await page.goto("/sessions/new");
  const events = page.getByRole("list", { name: "Recorded events" }).getByRole("listitem");
  await page.getByRole("button", { name: "Stop recording", exact: true }).click();
  const count = await events.count();
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await expect(events).toHaveCount(count);
  await page.getByRole("button", { name: "Resume recording", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(events).toHaveCount(count + 2);
});

test("cancels discard then clears the recording on confirmation", async ({ page }) => {
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  const events = page.getByRole("list", { name: "Recorded events" }).getByRole("listitem");
  // Wait for the initial view, click, and effect-driven cart observation.
  await expect(events).toHaveCount(3);
  await page.getByRole("button", { name: "Discard recording", exact: true }).click();
  await page.getByRole("button", { name: "Keep recording", exact: true }).click();
  await expect(events).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Discard recording", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Discard recording", exact: true }).click();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(events).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cart (0)", exact: true })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText("00:00");
  await expect(page.getByRole("button", { name: "Stop & continue", exact: true })).toBeDisabled();
});

test("continues with a preserved local recording summary", async ({ page }) => {
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  const events = page.getByRole("list", { name: "Recorded events" }).getByRole("listitem");
  // Wait for the initial view, click, and effect-driven cart observation.
  await expect(events).toHaveCount(3);
  await page.getByRole("button", { name: "Stop & continue", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Recording ready" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Review recording", exact: true })).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(events).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Stop & continue", exact: true })).toBeFocused();
  await expect(page.getByRole("button", { name: "Resume recording", exact: true })).toBeVisible();
});

test("accumulates short recording intervals and excludes stopped time", async ({ page }) => {
  await page.clock.install();
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Discard recording", exact: true }).click();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  for (let cycle = 0; cycle < 5; cycle++) {
    await page.getByRole("button", { name: cycle ? "Resume recording" : "Start recording", exact: true }).click();
    await page.clock.runFor(650);
    await page.getByRole("button", { name: "Stop recording", exact: true }).click();
  }
  await expect(page.getByRole("timer")).toHaveText("00:03");
  await page.clock.runFor(5000);
  await expect(page.getByRole("timer")).toHaveText("00:03");
  await page.getByRole("button", { name: "Resume recording", exact: true }).click();
  await page.clock.runFor(800);
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await expect(page.getByRole("list", { name: "Recorded events" }).getByRole("listitem").last()).toContainText("00:04");
  await page.getByRole("button", { name: "Stop & continue", exact: true }).click();
  await page.clock.runFor(5000);
  await expect(page.getByRole("dialog", { name: "Recording ready" })).toContainText("00:04");
});
