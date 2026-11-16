import { test, expect } from "@playwright/test";

test("shows the generated regression test and metrics", async ({ page }) => {
  await page.goto("/sessions/0012/test");
  await expect(page.getByRole("heading", { name: "Generated test", exact: true })).toBeVisible();
  await expect(page.getByText("Test generated successfully", { exact: true })).toBeVisible();
  const code = page.getByRole("region", { name: "Generated Playwright test" });
  await expect(code).toContainText("from '@playwright/test'");
  await expect(code).toContainText("name: 'Cart (1)'");
  await expect(page.getByText("1,240", { exact: true })).toBeVisible();
  await expect(page.getByText("410", { exact: true })).toBeVisible();
  await expect(page.getByText("1.8 seconds", { exact: true })).toBeVisible();
});

test("copies the complete source using the keyboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/sessions/0012/test");
  await page.getByRole("button", { name: "Copy test", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Test copied");
  const source = await page.evaluate(() => navigator.clipboard.readText());
  expect(source.replace(/\r\n/g, "\n")).toBe(`import { test, expect } from '@playwright/test';

test('cart persists after changing shipping country', async ({ page }) => {
  await page.goto('http://localhost:3000/sessions/new');

  // Replay the recorded steps.
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.getByRole('button', { name: 'Checkout', exact: true }).click();
  await page.getByLabel('Shipping country').selectOption('Canada');

  // The cart should retain its item.
  await expect(
    page.getByRole('button', { name: 'Cart (1)', exact: true }),
  ).toBeVisible();
});
`);
});

test("explains clipboard failure and keeps the code available", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: async () => { throw new Error("Denied"); } },
  }));
  await page.goto("/sessions/0012/test");
  await page.getByRole("button", { name: "Copy test", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Select the code");
  await expect(page.getByRole("region", { name: "Generated Playwright test" })).toContainText("toBeVisible");
});

for (const denied of [false, true]) {
  test(`reannounces repeated clipboard ${denied ? "failures" : "successes"}`, async ({ page, context }) => {
    if (denied) {
      await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async () => { throw new Error("Denied"); } },
      }));
    } else {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    }
    await page.goto("/sessions/0012/test");
    const copy = page.getByRole("button", { name: "Copy test", exact: true });
    const feedback = page.getByRole("status");
    const message = denied ? /Select the code/ : /Test copied/;
    await copy.click();
    await expect(feedback).toContainText(message);
    // Live regions need a fresh text or child mutation to announce identical feedback.
    await feedback.evaluate(element => {
      const observer = new MutationObserver(() => {
        element.setAttribute("data-announcement", element.textContent ?? "");
        observer.disconnect();
      });
      observer.observe(element, { childList: true, characterData: true, subtree: true });
    });
    await copy.click();
    await expect(feedback).toHaveAttribute("data-announcement", message);
  });
}

test("regenerates a local preview and prevents duplicate requests", async ({ page }) => {
  await page.clock.install();
  await page.goto("/sessions/0012/test");
  const code = page.getByRole("region", { name: "Generated Playwright test" });
  const original = await code.innerText();
  await page.getByRole("button", { name: "Regenerate test", exact: true }).click();
  await expect(page.getByRole("button", { name: "Regenerating preview", exact: true })).toBeDisabled();
  await expect(code).toHaveText(original);
  await page.clock.runFor(1000);
  await expect(page.getByRole("status")).toContainText("Preview regenerated");
  await expect(page.getByRole("button", { name: "Regenerate test", exact: true })).toBeEnabled();
  await expect(code).toHaveText(original);
  await page.getByRole("button", { name: "Regenerate test", exact: true }).click();
  await page.clock.runFor(1000);
  await expect(page.getByRole("button", { name: "Regenerate test", exact: true })).toBeEnabled();
  await expect(page.getByText(/Local preview\. Regeneration uses sample data/)).toBeVisible();
});

test("preserves the session ID in navigation", async ({ page }) => {
  await page.goto("/sessions/cart%20regression/test");
  await expect(page.getByRole("link", { name: /Session/ })).toContainText("cart regression");
  await expect(page.getByRole("link", { name: "Run test", exact: true })).toHaveAttribute("href", "/sessions/cart%20regression/results");
  await expect(page.getByRole("link", { name: /Session/ })).toHaveAttribute("href", "/sessions/cart%20regression");
});

test("keeps mobile code scrollable without overflowing the page", async ({ page }) => {
  await page.goto("/sessions/0012/test");
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const code = page.getByRole("region", { name: "Generated Playwright test" });
    expect(await code.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
    await code.focus();
    await expect(code).toBeFocused();
    await expect(code).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => code.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    await expect(page.getByRole("link", { name: "Run test", exact: true })).toBeVisible();
  }
});
