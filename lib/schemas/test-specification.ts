import { type DemoElementId } from "../demo/elements";

export type TestAction =
  | {
      action: "click";
      target: DemoElementId;
    }
  | {
      action: "fill";
      target: DemoElementId;
      value: string;
    }
  | {
      action: "select";
      target: DemoElementId;
      value: string;
    }
  | {
      action: "navigate";
      path: string;
    };

export type TestAssertion =
  | {
      type: "text_equals";
      target: DemoElementId;
      expected: string;
    }
  | {
      type: "visible";
      target: DemoElementId;
    }
  | {
      type: "not_visible";
      target: DemoElementId;
    }
  | {
      type: "url_equals";
      expected: string;
    };

export interface TestSpecification {
  name: string;
  description: string;
  steps: TestAction[];
  assertion: TestAssertion;
}