import type { RecordedEvent } from "../schemas/recording";
import { demoElements } from "./elements";

export function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}

interface FormattedEvent {
  title: string;
  detail?: string;
}

export function formatEvent(
  event: RecordedEvent
): FormattedEvent {
  switch (event.type) {
    case "click":
      return {
        title: `Clicked ${demoElements[event.target].label}`
      };

    case "select":
      return {
        title: `Changed ${demoElements[event.target].label.toLowerCase()}`,
        detail: event.value
      };

    case "fill":
      return {
        title: `Filled ${demoElements[event.target].label}`,
        detail: event.value
      };

    case "navigation":
      return {
        title: `Navigated to ${event.path}`
      };

    case "view":
      return {
        title: event.view === "product"
          ? "Opened product page"
          : event.view === "checkout" ? "Opened checkout" : `Opened ${event.view}`
      };

    case "observation":
      return {
        title: `${demoElements[event.target].label} changed`,
        detail: `${event.previousValue} → ${event.currentValue}`
      };
  }
}
