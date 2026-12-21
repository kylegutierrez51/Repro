"use client";

import ThemeToggle from "@/app/theme/ThemeToggle";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { saveBugReport } from "@/lib/actions/session";
import { formatDuration, formatEvent } from "@/lib/demo/format-event";
import { demoElements } from "@/lib/demo/elements";
import type { BugReport } from "@/lib/schemas/bug-report";
import type { RecordedEvent } from "@/lib/schemas/recording";
import styles from "./review.module.css";

type ReportField = keyof BugReport;
type ReviewSession = {
  id: string;
  sessionNumber: number;
  events: RecordedEvent[];
  durationMs: number;
  bugReport: BugReport | null;
};

export default function SessionReview({ session }: { session: ReviewSession }) {
  const { events } = session;
  const observations = events.filter(event => event.type === "observation").length;
  const [report, setReport] = useState<BugReport>(session.bugReport ?? {
    title: "", observedBehavior: "", expectedBehavior: "",
  });
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ error?: string; saved?: boolean }>({});
  const [invalidFields, setInvalidFields] = useState<ReportField[]>([]);
  const titleRef = useRef<HTMLInputElement>(null);
  const observedRef = useRef<HTMLTextAreaElement>(null);
  const expectedRef = useRef<HTMLTextAreaElement>(null);

  function updateField(field: ReportField, value: string) {
    setFeedback({});
    setReport(previous => ({ ...previous, [field]: value }));
    setInvalidFields(previous => previous.filter(item => item !== field));
  }

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const intent = submitter?.getAttribute("value") === "generate" ? "generate" : "draft";
    setFeedback({});
    if (intent === "generate") {
      const invalid = (Object.keys(report) as ReportField[]).filter(field => !report[field].trim());
      setInvalidFields(invalid);
      if (invalid.length) {
        const refs = { title: titleRef, observedBehavior: observedRef, expectedBehavior: expectedRef };
        refs[invalid[0]].current?.focus();
        return;
      }
    } else {
      setInvalidFields([]);
    }
    startTransition(async () => {
      const result = await saveBugReport(session.id, report, intent);
      setFeedback(result);
    });
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/dashboard" className={styles.brand} aria-label="Repro home"><span className={styles.brandMark} aria-hidden="true"><i /><i /></span>Repro</Link>
          <nav className={styles.navigation} aria-label="Main navigation"><ThemeToggle /><Link href="/dashboard">Dashboard</Link></nav>
        </div>
      </header>

      <main className={styles.main}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/dashboard">Dashboard</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Session #{String(session.sessionNumber).padStart(4, "0")}</span>
        </nav>

        <div className={styles.intro}>
          <div><h1>Review recording</h1><p>Confirm the recorded actions and describe the bug.</p></div>
          <ol className={styles.workflow} aria-label="Session progress">
            <li>Record</li><li aria-current="step">Describe</li><li>Generate test</li>
          </ol>
        </div>

        <form noValidate onSubmit={submitReport}>
          <div className={styles.workspace}>
            <section className={styles.evidence} aria-labelledby="events-heading">
              <div className={styles.sectionHeading}>
                <h2 id="events-heading">Recorded events</h2>
                <span className={styles.eventCount}>{events.length} {events.length === 1 ? "event" : "events"}</span>
              </div>
              <ol className={styles.eventList} aria-label="Recorded events">
                {events.map((event, index) => {
                  const { title, detail } = formatEvent(event);
                  return (
                    <li key={event.id} className={event.type === "observation" ? styles.observation : undefined}>
                      <span className={styles.eventNumber} aria-hidden="true">{index + 1}</span>
                      <div className={styles.eventContent}>
                        <div className={styles.eventTop}>
                          <h3>{title}</h3>
                          <time>{formatDuration(Math.floor(event.timestampMs / 1000))}</time>
                        </div>
                        {event.type === "observation" ? (
                          <div className={styles.valueChange}>
                            <span>{demoElements[event.target].label}</span>
                            <s>{event.previousValue}</s><span>→</span><strong>{event.currentValue}</strong>
                          </div>
                        ) : detail && <p>{detail}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
              <p className={styles.evidenceNote}>Recorded actions provide the steps. Your description adds what should have happened.</p>
            </section>

            <section className={styles.details} aria-labelledby="details-heading">
              <div className={styles.sectionHeading}><h2 id="details-heading">Bug details</h2></div>
              <div className={styles.fields}>
                <div className={styles.field}>
                  <label htmlFor="bug-title">Bug title</label>
                  <input ref={titleRef} id="bug-title" name="title" readOnly={pending} value={report.title}
                    onChange={event => updateField("title", event.target.value)}
                    aria-invalid={invalidFields.includes("title") || undefined}
                    aria-describedby={invalidFields.includes("title") ? "report-error" : undefined} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="observed-behavior">What went wrong?</label>
                  <textarea ref={observedRef} id="observed-behavior" name="observedBehavior" readOnly={pending} rows={4} value={report.observedBehavior}
                    onChange={event => updateField("observedBehavior", event.target.value)}
                    aria-invalid={invalidFields.includes("observedBehavior") || undefined}
                    aria-describedby={invalidFields.includes("observedBehavior") ? "report-error" : undefined} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="expected-behavior">Expected behavior</label>
                  <textarea ref={expectedRef} id="expected-behavior" name="expectedBehavior" readOnly={pending} rows={3} value={report.expectedBehavior}
                    onChange={event => updateField("expectedBehavior", event.target.value)}
                    aria-invalid={invalidFields.includes("expectedBehavior") || undefined}
                    aria-describedby={invalidFields.includes("expectedBehavior") ? "report-error" : "expected-help"} />
                  <p id="expected-help" className={styles.fieldHelp}>Describe the result a passing test should verify.</p>
                </div>
              </div>
              {invalidFields.length > 0 && <p id="report-error" role="alert" className={styles.error}>Complete all three bug details before generating a test.</p>}
              {feedback.error && <p className={styles.error} role="alert">{feedback.error}</p>}
            </section>
          </div>

          <section className={styles.summary} aria-labelledby="summary-heading">
            <h2 id="summary-heading">Recording summary</h2>
            <ul className={styles.summaryList}>
              <li><strong>{events.length}</strong> {events.length === 1 ? "event" : "events"}</li>
              <li>Duration <strong>{formatDuration(Math.floor(session.durationMs / 1000))}</strong></li>
              <li><strong>{observations}</strong> {observations === 1 ? "observed change" : "observed changes"}</li>
            </ul>
          </section>

          <footer className={styles.actions}>
            <Link href="/sessions/new" className={styles.backLink}>Start new recording</Link>
            <div className={styles.submitActions}>
              <p role="status">{pending ? "Saving…" : feedback.saved ? "Draft saved." : ""}</p>
              <button type="submit" value="draft" className={styles.saveButton} disabled={pending}>Save draft</button>
              <button type="submit" value="generate" className={styles.primaryButton} disabled={pending}>Generate AI Test<span aria-hidden="true">✦</span></button>
            </div>
          </footer>
        </form>
      </main>
    </div>
  );
}
