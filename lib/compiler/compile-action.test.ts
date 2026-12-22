import assert from "node:assert/strict";
import { test } from "node:test";
import { compileAction } from "./compile-action";

test("compileAction navigates to a relative route", () => {
  assert.equal(
    compileAction({ action: "navigate", path: "/sessions/new" }),
    'await page.goto("/sessions/new");',
  );
});

test("compileAction clicks the element with the given test ID", () => {
  assert.equal(
    compileAction({ action: "click", target: "add-to-cart" }),
    'await page.getByTestId("add-to-cart").click();',
  );
});

test("compileAction selects the supplied country", () => {
  assert.equal(
    compileAction({ action: "select", target: "shipping-country", value: "Canada" }),
    'await page.getByTestId("shipping-country").selectOption("Canada");',
  );
});

test("compileAction escapes quotes, backslashes and newlines in fill values", () => {
  // DemoShop has no text input yet. This checks source generation only.
  assert.equal(
    compileAction({ action: "fill", target: "shipping-country", value: 'Line "one"\nC:\\cart' }),
    'await page.getByTestId("shipping-country").fill("Line \\"one\\"\\nC:\\\\cart");',
  );
});
