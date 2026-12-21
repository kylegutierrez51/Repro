import { test, expect } from "@playwright/test";

test("defaults to dark even with a light system preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/dashboard");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(15, 23, 42)");
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
});

test("toggles with the keyboard and remembers the choice", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Switch to light mode" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(245, 247, 251)");
  await page.reload();
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("ignores an invalid saved preference", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("repro-theme", "invalid"));
  await page.goto("/dashboard");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("still toggles when browser storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Blocked"); } });
  });
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const route of ["/sessions/new", "/sessions/example-1", "/sessions/0012/test", "/sessions/0012/results"]) {
  test(`supports both themes and header placement on ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && /hydrat/i.test(message.text())) errors.push(message.text());
    });
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await page.goto(route);
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    const toggle = nav.getByRole("button", { name: "Switch to dark mode" });
    await expect(toggle).toBeVisible();
    const buttonBox = await toggle.boundingBox();
    const linkBox = await nav.getByRole("link", { name: "Dashboard", exact: true }).boundingBox();
    expect(buttonBox!.x + buttonBox!.width).toBeLessThanOrEqual(linkBox!.x);
    await expect(page.getByRole("banner")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("banner")).toHaveCSS("background-color", "rgb(24, 34, 53)");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(15, 23, 42)");
    await nav.getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("restores saved light mode before hydration", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("repro-theme", "light"));
  // Hold the application bundle so only the server HTML and bootstrap script run.
  await page.route("**/_next/**/*.js*", route => route.abort());
  await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(245, 247, 251)");
});
