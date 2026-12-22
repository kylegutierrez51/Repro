import type { TestAction, TestAssertion } from "@/lib/schemas/test-specification";

export const shippingCountries = ["United States", "Canada", "United Kingdom", "Australia"] as const;

export interface ElementMetadata {
  testId: string;
  label: string;
  role: string;
  allowedActions: TestAction["action"][];
  allowedAssertions: TestAssertion["type"][];
  singularUnit?: string;
  pluralUnit?: string;
}

export const demoElements = {
  "add-to-cart": {
    testId: "add-to-cart",
    label: "Add to cart",
    role: "button",
    allowedActions: ["click"],
    allowedAssertions: ["visible"],
  },

  checkout: {
    testId: "checkout",
    label: "Checkout",
    role: "button",
    allowedActions: ["click"],
    allowedAssertions: ["visible"],
  },
  
  "cart-button": {
    testId: "cart-button",
    label: "Cart",
    role: "button",
    allowedActions: ["click"],
    allowedAssertions: ["visible"],
  },

  "shipping-country": {
    testId: "shipping-country",
    label: "Shipping country",
    role: "combobox",
    allowedActions: ["select"],
    allowedAssertions: ["visible"],
  },

  "cart-count": {
    testId: "cart-count",
    label: "Cart count",
    role: "status",
    allowedActions: [],
    allowedAssertions: ["text_equals", "visible"],
    singularUnit: "item in cart",
    pluralUnit: "items in cart",
  },
} satisfies Record<string, ElementMetadata>;

export type DemoElementId = keyof typeof demoElements;
