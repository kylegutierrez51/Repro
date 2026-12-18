import { BugReport } from "./bug-report";

export type RecordedEvent = {
  id: string;
  timestampMs: number;
} & (
  | {
      type: "click";
      target: string;
    }
  | {
      type: "fill";
      target: string;
      value: string;
    }
  | {
      type: "select";
      target: string;
      value: string;
    }
  | {
      type: "navigation";
      path: string;
    }
  | {
      type: "observation";
      target: string;
      previousValue: string;
      currentValue: string;
    }
);

export interface RecordingSession {
  id: string;
  createdAt: string;
  durationMs: number;
  events: RecordedEvent[];
  bugReport: BugReport | null;
}
