import assert from "node:assert/strict";
import { test } from "node:test";
import { compileTest } from "../compiler/compile-test";
import { cartRegressionSpecification as cart } from "../demo/cart-regression";
import { claudeOutputSchema } from "./claude-output";

const openShop = { action: "navigate", path: "/sessions/new" };

test("the cart specification passes through validation and compilation unchanged", () => {
  const parsed = claudeOutputSchema.parse(cart);
  assert.deepEqual(parsed, cart);
  assert.equal(compileTest(parsed), compileTest(cart));
});

test("the demo supports visibility and URL assertions", () => {
  for (const assertion of [
    { type: "visible", target: "shipping-country" },
    { type: "url_equals", expected: "/sessions/new" },
  ]) {
    const input = { ...cart, assertion };
    assert.deepEqual(claudeOutputSchema.parse(input), input);
  }
});

test("rejects incomplete specifications and extra fields at every level", () => {
  for (const input of [
    { ...cart, name: "   " },
    { ...cart, description: "\n" },
    { ...cart, steps: [] },
    { ...cart, assertion: undefined },
    { ...cart, assertion: [cart.assertion] },
    { ...cart, compiledCode: "unexpected" },
    { ...cart, steps: [{ ...openShop, target: "checkout" }] },
    { ...cart, assertion: { ...cart.assertion, selector: "#cart" } },
  ]) {
    assert.equal(claudeOutputSchema.safeParse(input).success, false, JSON.stringify(input));
  }
});

test("requires initial navigation and restricts all navigation to DemoShop", () => {
  const missingNavigation = claudeOutputSchema.safeParse({ ...cart, steps: cart.steps.slice(1) });
  assert.equal(missingNavigation.success, false);
  assert.deepEqual(missingNavigation.error.issues[0].path, ["steps", 0, "action"]);

  for (const path of ["/dashboard", "/checkout", "https://example.com", "//example.com"]) {
    const steps = [openShop, { action: "navigate", path }];
    assert.equal(claudeOutputSchema.safeParse({ ...cart, steps }).success, false, path);
  }
});

test("rejects unknown actions, invalid targets and unavailable country options", () => {
  for (const step of [
    { action: "evaluate", value: "unexpected" },
    { action: "click", target: "missing" },
    { action: "click", target: "cart-count" },
    { action: "fill", target: "shipping-country", value: "Canada" },
    { action: "select", target: "checkout", value: "Canada" },
    { action: "select", target: "shipping-country" },
    { action: "select", target: "shipping-country", value: "France" },
  ]) {
    const input = { ...cart, steps: [openShop, step] };
    assert.equal(claudeOutputSchema.safeParse(input).success, false, JSON.stringify(step));
  }
});

test("rejects unsupported assertions, invalid expected values and external URLs", () => {
  for (const assertion of [
    { type: "not_visible", target: "cart-count" },
    { type: "visible", target: "missing" },
    { type: "text_equals", target: "checkout", expected: "1" },
    { ...cart.assertion, expected: 1 },
    { ...cart.assertion, expected: " " },
    { type: "url_equals", expected: "https://example.com" },
  ]) {
    assert.equal(claudeOutputSchema.safeParse({ ...cart, assertion }).success, false, JSON.stringify(assertion));
  }
});
