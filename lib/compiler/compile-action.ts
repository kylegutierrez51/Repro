import { TestAction } from "../schemas/test-specification";

export function compileAction(step: TestAction): string {
  switch (step.action) {
    case "click":
      return `await page.getByTestId(${JSON.stringify(step.target)}).click();`
    case "select":
      return `await page.getByTestId(${JSON.stringify(step.target)}).selectOption(${JSON.stringify(step.value)});`
    case "fill":
      return `await page.getByTestId(${JSON.stringify(step.target)}).fill(${JSON.stringify(step.value)});`
    case 'navigate':
      return `await page.goto(${JSON.stringify(step.path)});`
  }
}
