import assert from "node:assert/strict";
import { test } from "node:test";
import { compileAssertion } from "./compile-assertion";

test("compileAssertion checks text on a locator and escapes the expected text", () => {
  assert.equal(
    compileAssertion({ type: "text_equals", target: "cart-count", expected: 'Cart "1"\nitem' }),
    'await expect(page.getByTestId("cart-count")).toHaveText("Cart \\"1\\"\\nitem");',
  );
});

test("compileAssertion checks that a locator is visible", () => {
  assert.equal(
    compileAssertion({ type: "visible", target: "checkout" }),
    'await expect(page.getByTestId("checkout")).toBeVisible();',
  );
});

test("compileAssertion checks that a locator is hidden", () => {
  assert.equal(
    compileAssertion({ type: "not_visible", target: "add-to-cart" }),
    'await expect(page.getByTestId("add-to-cart")).toBeHidden();',
  );
});

test("compileAssertion checks a URL on the page itself", () => {
  assert.equal(
    compileAssertion({ type: "url_equals", expected: "/sessions/new" }),
    'await expect(page).toHaveURL("/sessions/new");',
  );
});
