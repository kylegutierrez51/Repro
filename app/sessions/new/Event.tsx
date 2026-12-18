import styles from "./recording.module.css";
import { RecordedEvent } from "@/lib/schemas/recording";
import { formatDuration } from "./RecordingWorkspace";
import { formatEvent } from "@/lib/demo/format-event";

export default function Event({ event, index }: { event: RecordedEvent, index: number }) {
  const { title, detail } = formatEvent(event);
  return (
    <li key={event.id}>
      <span className={`${styles.eventNumber} ${event.type === "observation" ? styles.observationNumber : ""}`}>
        {index + 1}
      </span>
      <div>
        <div className={styles.eventTitle}>{title}</div>
        {detail && <p>{detail}</p>}
        <time>{formatDuration(Math.floor(event.timestampMs / 1000))}</time>
      </div>
    </li>
  );
}
