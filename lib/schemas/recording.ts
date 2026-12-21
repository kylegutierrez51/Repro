import type { BugReport } from "./bug-report";
import { demoElements, type DemoElementId } from "../demo/elements";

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

// Validates the events JSON before adding it to the RecordingSession table in the database
export function isRecordedEvent(value: unknown): value is RecordedEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as Record<string, unknown>;
  if (typeof event.id !== "string" || typeof event.timestampMs !== "number" ||
      !Number.isSafeInteger(event.timestampMs) || event.timestampMs < 0) return false;

  if (event.type === "view") return typeof event.view === "string";
  if (event.type === "navigation") return typeof event.path === "string";
  if (typeof event.target !== "string" || !Object.hasOwn(demoElements, event.target)) return false;
  switch (event.type) {
    case "click":
      return true;
    case "fill":
    case "select":
      return typeof event.value === "string";
    case "observation":
      return typeof event.previousValue === "string" && typeof event.currentValue === "string";
    default:
      return false;
  }
}

export interface RecordingSession {
  id: string;
  createdAt: string;
  durationMs: number;
  events: RecordedEvent[];
  bugReport: BugReport | null;
}
