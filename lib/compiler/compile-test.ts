import type { TestSpecification } from "../schemas/test-specification";
import { compileAssertion } from "./compile-assertion";
import { compileAction } from "./compile-action";

export function compileTest(spec: TestSpecification): string {
  let code = `import { test, expect } from "@playwright/test";\n\ntest(${JSON.stringify(spec.name)}, async ({ page }) => {\n`;

  for (let i = 0; i < spec.steps.length; i++) {
    code += "  " + compileAction(spec.steps[i]) + "\n";
  }
  code += "  " + compileAssertion(spec.assertion) + "\n});";
  return code;
}
