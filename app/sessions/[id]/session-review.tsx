"use client";

import ThemeToggle from "../../theme/theme-toggle";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import styles from "./review.module.css";

const recordedEvents = [
  { title: "Clicked Add to Cart", detail: "Everyday canvas tote added", time: "00:02" },
  { title: "Navigated to /checkout", detail: "Opened checkout with 1 item", time: "00:05" },
  { title: "Selected Canada", detail: "Shipping country changed from United States", time: "00:09" },
  { title: "Cart count changed to 0", detail: "The item disappeared after the country changed", time: "00:09" },
];

const initialReport = {
  title: "Cart resets on country change",
  observed: "The shopping cart becomes empty after changing the shipping country.",
  expected: "Cart should retain all added items.",
};

type ReportField = keyof typeof initialReport;

export default function SessionReview({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [report, setReport] = useState(initialReport);
  const [invalidFields, setInvalidFields] = useState<ReportField[]>([]);
  const titleRef = useRef<HTMLInputElement>(null);
  const observedRef = useRef<HTMLTextAreaElement>(null);
  const expectedRef = useRef<HTMLTextAreaElement>(null);

  function updateField(field: ReportField, value: string) {
    setReport(previous => ({ ...previous, [field]: value }));
    setInvalidFields(previous => previous.filter(item => item !== field));
  }

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = (Object.keys(report) as ReportField[]).filter(field => !report[field].trim());
    setInvalidFields(invalid);
    if (invalid.length) {
      const refs = { title: titleRef, observed: observedRef, expected: expectedRef };
      refs[invalid[0]].current?.focus();
      return;
    }
    router.push(`/sessions/${encodeURIComponent(sessionId)}/test`);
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
          <span aria-current="page">Session #{sessionId}</span>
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
                <span className={styles.eventCount}>4 events</span>
              </div>
              <p className={styles.sectionHelp}>The steps that led to the unexpected change.</p>
              <ol className={styles.eventList} aria-label="Recorded events">
                {recordedEvents.map((event, index) => (
                  <li key={event.title} className={index === 3 ? styles.observation : undefined}>
                    <span className={styles.eventNumber} aria-hidden="true">{index + 1}</span>
                    <div className={styles.eventContent}>
                      <div className={styles.eventTop}><h3>{event.title}</h3><time>{event.time}</time></div>
                      <p>{event.detail}</p>
                      {index === 3 && (
                        <div className={styles.cartChange} aria-label="Cart count changed from 1 item to 0 items">
                          <span>Cart items</span><s>1</s><span aria-hidden="true">→</span><strong>0</strong>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <p className={styles.evidenceNote}>Recorded actions provide the steps. Your description adds what should have happened.</p>
            </section>

            <section className={styles.details} aria-labelledby="details-heading">
              <div className={styles.sectionHeading}><h2 id="details-heading">Bug details</h2></div>
              <p className={styles.sectionHelp}>Give the test a clear outcome to check.</p>
              <div className={styles.fields}>
                <div className={styles.field}>
                  <label htmlFor="bug-title">Bug title</label>
                  <input ref={titleRef} id="bug-title" name="title" required value={report.title}
                    onChange={event => updateField("title", event.target.value)}
                    aria-invalid={invalidFields.includes("title") || undefined}
                    aria-describedby={invalidFields.includes("title") ? "report-error" : undefined} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="observed-behavior">What went wrong?</label>
                  <textarea ref={observedRef} id="observed-behavior" name="observed" required rows={4} value={report.observed}
                    onChange={event => updateField("observed", event.target.value)}
                    aria-invalid={invalidFields.includes("observed") || undefined}
                    aria-describedby={invalidFields.includes("observed") ? "report-error" : undefined} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="expected-behavior">Expected behavior</label>
                  <textarea ref={expectedRef} id="expected-behavior" name="expected" required rows={3} value={report.expected}
                    onChange={event => updateField("expected", event.target.value)}
                    aria-invalid={invalidFields.includes("expected") || undefined}
                    aria-describedby={invalidFields.includes("expected") ? "report-error" : "expected-help"} />
                  <p id="expected-help" className={styles.fieldHelp}>Describe the result a passing test should verify.</p>
                </div>
              </div>
              {invalidFields.length > 0 && <p id="report-error" role="alert" className={styles.error}>Complete all three bug details before generating a test.</p>}
            </section>
          </div>

          <section className={styles.summary} aria-labelledby="summary-heading">
            <h2 id="summary-heading">Recording summary</h2>
            <ul className={styles.summaryList}>
              <li><strong>4</strong> events</li>
              <li><strong>1</strong> page visited</li>
              <li><span className={styles.summaryDot} aria-hidden="true" /><strong>0</strong> browser exceptions</li>
            </ul>
          </section>


          <footer className={styles.actions}>
            <div><Link href="/sessions/new" className={styles.backLink}><span aria-hidden="true">←</span>Back to Recording</Link><p>Opens a new recording.</p></div>
            <button type="submit" className={styles.primaryButton}>Generate AI Test<span aria-hidden="true">✦</span></button>
          </footer>
          <p className={styles.previewNote}>Frontend preview. Generate AI Test opens a sample test; no AI request is made. Edits stay on this page until you leave.</p>
        </form>
      </main>
    </div>
  );
}
