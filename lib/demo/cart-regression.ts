import type { TestSpecification } from "../schemas/test-specification";

export const cartRegressionSpecification = {
  name: "Cart persists after changing shipping country",
  description: "Verify that changing the shipping country preserves cart contents.",
  steps: [
    { action: "navigate", path: "/sessions/new" },
    { action: "click", target: "add-to-cart" },
    { action: "click", target: "checkout" },
    { action: "select", target: "shipping-country", value: "Canada" },
  ],
  assertion: {
    type: "text_equals",
    target: "cart-count",
    expected: "1",
  },
} satisfies TestSpecification;
