import { z } from "zod";
import { demoElements, shippingCountries, type DemoElementId, type ElementMetadata } from "../demo/elements";
import type { TestSpecification } from "./test-specification";

const demoPath = z.literal("/sessions/new");
const nonBlank = z.string().regex(/\S/, "Expected a non-blank string.");

function targetsFor(allowed: (element: ElementMetadata) => boolean) {
  const ids = Object.keys(demoElements) as DemoElementId[];
  return z.enum(ids.filter(id => allowed(demoElements[id])));
}

// Only expose operations that DemoShop supports, even if the compiler can emit more.
const stepSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("navigate"), path: demoPath }),
  z.strictObject({
    action: z.literal("click"),
    target: targetsFor(element => element.allowedActions.includes("click")),
  }),
  z.strictObject({
    action: z.literal("select"),
    target: targetsFor(element => element.allowedActions.includes("select")),
    value: z.enum(shippingCountries),
  }),
]);

const assertionSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("text_equals"),
    target: targetsFor(element => element.allowedAssertions.includes("text_equals")),
    expected: nonBlank,
  }),
  z.strictObject({
    type: z.literal("visible"),
    target: targetsFor(element => element.allowedAssertions.includes("visible")),
  }),
  z.strictObject({ type: z.literal("url_equals"), expected: demoPath }),
]);

export const claudeOutputSchema = z.strictObject({
  name: nonBlank,
  description: nonBlank,
  steps: z.array(stepSchema).min(1).refine(
    steps => steps.length === 0 || steps[0].action === "navigate",
    { message: "The first step must open DemoShop at /sessions/new.", path: [0, "action"] },
  ),
  assertion: assertionSchema,
}) satisfies z.ZodType<TestSpecification>;
