"use client";

import ThemeToggle from "@/app/theme/ThemeToggle";

import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./recording.module.css";
import { useEffect, useLayoutEffect, useRef, useState, useActionState } from "react";
import DemoShop from "./DemoShop";
import { EventPayload, RecordedEvent } from "@/lib/schemas/recording";
import Event from "./Event";
import { formatDuration } from "@/lib/demo/format-event";
import { createRecordingSession } from "@/lib/actions/session";

type RecordingClock = { elapsedMs: number; startedAt: number | null };

function recordedMilliseconds(clock: RecordingClock) {
  const activeMs = clock.startedAt === null ? 0 : performance.now() - clock.startedAt;
  return Math.floor(clock.elapsedMs + activeMs);
}

function recordedSeconds(clock: RecordingClock) {
  return Math.floor(recordedMilliseconds(clock) / 1000);
}

export default function RecordingWorkspace() {
  // A new visit starts a fresh recording, while browser Back can restore work in progress.
  const { bfcacheId } = useRouter();
  return <Recorder key={bfcacheId} />;
}

function Recorder() {
  const [isRecording, setIsRecording] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [events, setEvents] = useState<RecordedEvent[]>([
    {
      id: "initial",
      type: "view",
      view: "product",
      timestampMs: 0
    }
  ]);
  const listRef = useRef<HTMLOListElement>(null);
  const discardDialogRef = useRef<HTMLDialogElement>(null);
  const completionDialogRef = useRef<HTMLDialogElement>(null);
  const captureButtonRef = useRef<HTMLButtonElement>(null);
  const currentPageRef = useRef("Product page");
  const clockRef = useRef<RecordingClock>({ elapsedMs: 0, startedAt: null });
  const [state, formAction, isPending] = useActionState(
    async () => {
      return createRecordingSession({
        events,
        durationMs: recordedMilliseconds(clockRef.current)
      });
    },
    null
  );

  // Next can hide the recorder without unmounting its dialogs. Release modal focus on navigation.
  useLayoutEffect(() => {
    const completion = completionDialogRef.current;
    const discard = discardDialogRef.current;
    return () => {
      completion?.close();
      discard?.close();
    };
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    clockRef.current.startedAt ??= performance.now();
    const interval = window.setInterval(() => setElapsedSeconds(recordedSeconds(clockRef.current)), 200);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [events.length]);

  function recordEvent(event: EventPayload) {
    if (!isRecording) return;
    const captured = { ...event, id: crypto.randomUUID(), timestampMs: recordedMilliseconds(clockRef.current) };
    setEvents(previous => [...previous, captured]);
  }

  function toggleRecording() {
    if (isRecording) {
      stopRecording();
      return;
    }
    if (!isRecording && events.length === 0) {
      setEvents([{ id: "initial", type: "view", view: "product", timestampMs: 0 }]);
    }
    clockRef.current.startedAt = performance.now();
    setIsRecording(true);
  }

  function stopRecording() {
    const clock = clockRef.current;
    if (clock.startedAt !== null) clock.elapsedMs += performance.now() - clock.startedAt;
    clock.startedAt = null;
    setElapsedSeconds(recordedSeconds(clock));
    setIsRecording(false);
  }

  function discardRecording() {
    setIsRecording(false);
    setEvents([]);
    setElapsedSeconds(0);
    clockRef.current = { elapsedMs: 0, startedAt: null };
    setResetKey(previous => previous + 1);
    currentPageRef.current = "Product page";
    discardDialogRef.current?.close();
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/dashboard" className={styles.brand} aria-label="Repro home"><span className={styles.brandMark} aria-hidden="true"><i /><i /></span>Repro</Link>
          <nav aria-label="Main navigation">
            <ThemeToggle />
            <Link href="/dashboard">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.intro}>
          <div><h1>New recording</h1><p>Reproduce the bug using the demo application below.</p></div>
          <span className={styles.workflow}><b>Record</b><span aria-hidden="true">/</span> Describe <span aria-hidden="true">/</span> Generate test</span>
        </div>

        <div className={styles.workspace}>

          <section className={styles.captureBar} aria-label="Recording controls">
            <div className={styles.captureState}>
              <span className={`${styles.recordDot} ${!isRecording ? styles.stoppedDot : ""}`} aria-hidden="true" />
              <strong aria-live="polite">{isRecording ? "Recording" : "Recording stopped"}</strong>
              <span className={styles.captureHelp}>
                {isRecording ? "Your interactions are being captured" : "Your recorded steps are kept here"}
              </span>
            </div>

            <div className={styles.captureActions}>
              <span role="timer" aria-label="Recording duration" className={styles.timer}>{formatDuration(elapsedSeconds)}</span>
              <span className={styles.eventCount}>{events.length} {events.length === 1 ? "event" : "events"}</span>
              <button ref={captureButtonRef} className={styles.stopButton} onClick={toggleRecording}>
                <span className={styles.stopSquare} aria-hidden="true" />
                {isRecording ? "Stop recording" : events.length ? "Resume recording" : "Start recording"}
              </button>
            </div>
          </section>

          <div className={styles.columns}>
            <DemoShop onEvent={recordEvent} resetKey={resetKey} />

            <aside className={styles.events} aria-labelledby="events-heading">
              <div className={styles.eventsHeading}>
                <h2 id="events-heading">Recorded events</h2>
                <span className={styles.countBadge} aria-live="polite" aria-label={`${events.length} recorded events`}>{events.length}</span>
              </div>
              <ol ref={listRef} aria-label="Recorded events" className={styles.eventList} tabIndex={0}>
                {events.map((event, index) => (
                  <Event key={event.id} event={event} index={index} />
                ))}
              </ol>
              {events.length === 0 && <p className={styles.emptyEvents}>No recorded steps yet. Start recording, then interact with the demo shop.</p>}
              <div className={styles.listening}>
                <span aria-hidden="true" />{isRecording ? "Listening for your next action" : "Capture stopped. Resume to add steps."}
              </div>
            </aside>

          </div>
        </div>

        <footer className={styles.actions}>
          <button className={styles.discardButton} disabled={events.length === 0} onClick={() => discardDialogRef.current?.showModal()}>Discard recording</button>
          <div className={styles.continueGroup}>
            <span>You can describe the bug next.</span>
            <button className={styles.primaryButton} disabled={events.length === 0} onClick={() => { stopRecording(); completionDialogRef.current?.showModal(); }}>
              Stop &amp; continue
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </footer>

        <dialog ref={discardDialogRef} aria-labelledby="discard-title" aria-describedby="discard-description" className={styles.dialog} onClose={() => { if (events.length === 0) captureButtonRef.current?.focus(); }}>
          <h2 id="discard-title">Discard this recording?</h2>
          <p id="discard-description">Your recorded steps will be cleared and the demo shop will reset. You can start a new recording.</p>
          <div className={styles.dialogActions}>
            <button className={styles.discardButton} onClick={() => discardDialogRef.current?.close()}>Keep recording</button>
            <button className={styles.dangerButton} onClick={discardRecording}>Discard</button>
          </div>
        </dialog>
        <dialog ref={completionDialogRef} aria-labelledby="completion-title" aria-describedby="completion-description" className={styles.dialog}>
          <span className={styles.readyIcon} aria-hidden="true">✓</span>
          <h2 id="completion-title">Recording ready</h2>
          <p id="completion-description">Save your steps, then describe what went wrong and what should have happened.</p>
          <dl className={styles.summary}>
            <div><dt>Recorded events</dt><dd>{events.length}</dd></div>
            <div><dt>Duration</dt><dd>{formatDuration(elapsedSeconds)}</dd></div>
          </dl>
          <form action={formAction}>
            {state?.error && (
              <p role="alert">{state.error}</p>
            )}

            <div className={styles.dialogActions}>
              <button
                type="button"
                className={styles.discardButton}
                disabled={isPending}
                onClick={() => completionDialogRef.current?.close()}
              >
                Back to recording
              </button>

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={isPending}
              >
                {isPending ? "Saving recording..." : "Review recording"}
              </button>
            </div>
          </form>
        </dialog>
      </main>
    </div>
  );
}
