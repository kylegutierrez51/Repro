import assert from "node:assert/strict";
import { test } from "node:test";
import { cartRegressionSpecification } from "../demo/cart-regression";
import { compileTest } from "./compile-test";

test("compileTest emits a complete cart test with the assertion after the actions", () => {
  const expected = `import { test, expect } from "@playwright/test";

test("Cart persists after changing shipping country", async ({ page }) => {
  await page.goto("/sessions/new");
  await page.getByTestId("add-to-cart").click();
  await page.getByTestId("checkout").click();
  await page.getByTestId("shipping-country").selectOption("Canada");
  await expect(page.getByTestId("cart-count")).toHaveText("1");
});`;

  assert.equal(compileTest(cartRegressionSpecification), expected);
});

test("compileTest keeps a title with quotes, a backslash and a newline in one string", () => {
  const source = compileTest({
    ...cartRegressionSpecification,
    name: 'Cart "count" \\ Canada\ncheckout',
  });
  assert.equal(
    source.split("\n")[2],
    'test("Cart \\"count\\" \\\\ Canada\\ncheckout", async ({ page }) => {',
  );
});

test("compileTest preserves repeated actions and produces identical output on reruns", () => {
  const spec = structuredClone(cartRegressionSpecification);
  spec.steps.splice(1, 0, { action: "click", target: "add-to-cart" });
  spec.assertion.expected = "2";
  const original = structuredClone(spec);
  const source = compileTest(spec);

  // ensures compileTest(spec) does not accidentally modify spec
  assert.deepEqual(spec, original);
  assert.equal(compileTest(spec), source);
  assert.equal(source.split('getByTestId("add-to-cart").click()').length - 1, 2);
  assert.ok(source.includes('toHaveText("2")'));
});
