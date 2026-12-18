export type TestAction =
  | {
      action: "click";
      target: string;
    }
  | {
      action: "fill";
      target: string;
      value: string;
    }
  | {
      action: "select";
      target: string;
      value: string;
    }
  | {
      action: "navigate";
      path: string;
    };

export type TestAssertion =
  | {
      type: "text_equals";
      target: string;
      expected: string;
    }
  | {
      type: "visible";
      target: string;
    }
  | {
      type: "not_visible";
      target: string;
    }
  | {
      type: "url_equals";
      expected: string;
    };
