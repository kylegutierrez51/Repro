import { BugReport } from "./bug-report";
import type { DemoElementId } from "../demo/elements";

export type EventPayload = 
  | {
      type: "view"
      view: string;
    }
  | {
      type: "click";
      target: DemoElementId;
    }
  | {
      type: "fill";
      target: DemoElementId;
      value: string;
    }
  | {
      type: "select";
      target: DemoElementId;
      value: string;
    }
  | {
      type: "navigation";
      path: string;
    }
  | {
      type: "observation";
      target: DemoElementId;
      previousValue: string;
      currentValue: string;
    }


export type RecordedEvent = {
  id: string;
  timestampMs: number;
} & EventPayload;

export interface RecordingSession {
  id: string;
  createdAt: string;
  durationMs: number;
  events: RecordedEvent[];
  bugReport: BugReport | null;
}
