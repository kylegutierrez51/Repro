import { TestAssertion } from "../schemas/test-specification";

export function compileAssertion(assertion: TestAssertion): string {
  switch (assertion.type) {
    case "text_equals":
      return `await expect(page.getByTestId(${JSON.stringify(assertion.target)})).toHaveText(${JSON.stringify(assertion.expected)});`
    case "visible":
      return `await expect(page.getByTestId(${JSON.stringify(assertion.target)})).toBeVisible();`
    case "not_visible":
      return `await expect(page.getByTestId(${JSON.stringify(assertion.target)})).toBeHidden();`
    case 'url_equals':
      return `await expect(page).toHaveURL(${JSON.stringify(assertion.expected)});`
  }
}
