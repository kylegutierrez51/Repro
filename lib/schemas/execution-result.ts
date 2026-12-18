import { TestAssertion } from "./test-specification";

export type ExecutionOutcome =
  | "BUG_REPRODUCED"
  | "NOT_REPRODUCED"
  | "EXECUTION_ERROR";

export interface ExecutionStep {
  stepNumber: number;
  description: string;
  status: "passed" | "failed" | "skipped";
  durationMs: number;
}

export interface AssertionFailure {
  stepNumber: number;
  assertionType: TestAssertion["type"];
  target?: string;
  expected: string;
  actual: string;
  previousValue?: string;
  message: string;
}

export interface ExecutionResult {
  id: string;
  testVersionId: string;
  executedAt: string;
  durationMs: number;
  outcome: ExecutionOutcome;
  steps: ExecutionStep[];
  assertionFailure: AssertionFailure | null;
  executionError: string | null;
}
