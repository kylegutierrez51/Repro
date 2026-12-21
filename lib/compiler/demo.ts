import { cartRegressionSpecification } from "../demo/cart-regression";
import { claudeOutputSchema } from "../schemas/claude-output";
import { compileTest } from "./compile-test";

function main() {
  const specification = claudeOutputSchema.parse(cartRegressionSpecification);
  const code = compileTest(specification);
  console.log(code);
}

main();
