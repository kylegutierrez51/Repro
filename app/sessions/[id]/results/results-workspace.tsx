"use client";

import ThemeToggle from "../../../theme/theme-toggle";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./results.module.css";

const steps = [
  { title: "Opened product page", detail: "Everyday canvas tote", duration: "0.5s" },
  { title: "Added product to cart", detail: "Cart count increased to 1", duration: "0.3s" },
  { title: "Navigated to checkout", detail: "Checkout loaded", duration: "0.6s" },
  { title: "Changed shipping country", detail: "United States to Canada", duration: "0.4s" },
  { title: "Verified cart count", detail: "Cart count should remain 1", duration: "0.6s", failed: true },
];

type Run = { id: number; reproduced: boolean; duration: string };

const initialRuns: Run[] = [
  { id: 1, reproduced: true, duration: "2.4s" },
  { id: 2, reproduced: false, duration: "2.1s" },
];

function Icon({ name, className }: {
  name: "back" | "check" | "cross" | "rerun" | "code";
  className?: string;
}) {
  const paths = {
    back: "M19 12H5m6-6-6 6 6 6",
    check: "m5 12 4 4L19 6",
    cross: "m7 7 10 10M17 7 7 17",
    rerun: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
    code: "m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16",
  };
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export default function ResultsWorkspace({ sessionId }: { sessionId: string }) {
  const [runs, setRuns] = useState(initialRuns);
  const [selectedRun, setSelectedRun] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timerRef = useRef<number | null>(null);
  const rerunButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (!isRunning && restoreFocusRef.current) {
      restoreFocusRef.current = false;
      rerunButtonRef.current?.focus();
    }
  }, [isRunning]);

  function rerunTest() {
    if (timerRef.current !== null) return;
    const nextId = Math.max(...runs.map(run => run.id)) + 1;
    setIsRunning(true);
    setAnnouncement(`Simulating run #${nextId}…`);
    timerRef.current = window.setTimeout(() => {
      restoreFocusRef.current = document.activeElement === document.body
        || document.activeElement === rerunButtonRef.current;
      setRuns(previous => [{ id: nextId, reproduced: true, duration: "2.4s" }, ...previous]);
      setSelectedRun(nextId);
      setIsRunning(false);
      setAnnouncement(`Simulated run #${nextId} complete. Bug reproduced.`);
      timerRef.current = null;
    }, 600);
  }

  const testHref = `/sessions/${encodeURIComponent(sessionId)}/test`;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/dashboard" className={styles.brand} aria-label="Repro home">
            <span className={styles.brandMark} aria-hidden="true"><i /><i /></span>
            Repro
          </Link>
          <nav aria-label="Main navigation">
            <ThemeToggle />
            <Link href="/dashboard">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={testHref}><Icon name="back" />Generated test</Link>
          <span aria-hidden="true">/</span>
          <span className={styles.session}>Session #{sessionId}</span>
        </nav>

        <div className={styles.intro}>
          <h1>Test results</h1>
          <p>Cart persists after changing shipping country</p>
        </div>

        <section className={styles.workspace} aria-label="Execution result">
          <div className={styles.outcome}>
            <span className={styles.outcomeIcon} aria-hidden="true"><Icon name="cross" /></span>
            <div className={styles.outcomeCopy}>
              <h2>Bug reproduced</h2>
              <p>The generated test detected the reported cart-reset behavior.</p>
            </div>
            <dl className={styles.runSummary}>
              <div><dt>Viewing run</dt><dd>#{selectedRun}</dd></div>
              <div><dt>Duration</dt><dd>2.4s</dd></div>
            </dl>
          </div>

          <div className={styles.evidence}>
            <section className={styles.execution} aria-labelledby="execution-heading">
              <div className={styles.sectionHeading}>
                <h2 id="execution-heading">Test execution</h2>
                <span>4 passed, 1 failed</span>
              </div>
              <ol className={styles.steps} aria-label="Test execution">
                {steps.map((step, index) => (
                  <li key={step.title} className={step.failed ? styles.failedStep : undefined}>
                    <span className={styles.stepMarker} aria-hidden="true">
                      <Icon name={step.failed ? "cross" : "check"} />
                    </span>
                    <div className={styles.stepCopy}>
                      <div className={styles.stepTitle}>
                        <span className={styles.stepIndex}>{index + 1}.</span> {step.title}
                        <span className={styles.stepStatus}>{step.failed ? "Failed" : "Passed"}</span>
                      </div>
                      <p>{step.detail}</p>
                    </div>
                    <span className={styles.stepDuration}>{step.duration}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className={styles.failure} aria-labelledby="failure-heading">
              <div className={styles.sectionHeading}>
                <h2 id="failure-heading">Failure details</h2>
                <span className={styles.failureTag}>Assertion failed</span>
              </div>
              <div className={styles.failureBody}>
                <div className={styles.assertionIntro}>
                  <h3>Cart count changed</h3>
                  <p>Changing the shipping country cleared the cart. The item should have stayed in it.</p>
                </div>
                <div className={styles.comparison}>
                  <div className={styles.expected} role="group" aria-label="Expected cart count">
                    <span>Expected</span><strong>1</strong><span>item in cart</span>
                  </div>
                  <div className={styles.actual} role="group" aria-label="Actual cart count">
                    <span>Actual</span><strong>0</strong><span>items in cart</span>
                  </div>
                </div>
                <div className={styles.assertionError}>
                  <p><span className={styles.errorDot} aria-hidden="true" />Failure at step 5</p>
                  <code>Expected text &quot;1&quot; but received &quot;0&quot;</code>
                </div>
                <p className={styles.failureContext}>After step 4: Changed shipping country</p>
              </div>
            </section>
          </div>
        </section>

        <section className={styles.history} aria-labelledby="history-heading">
          <div className={styles.historyHeading}>
            <h2 id="history-heading">Execution history</h2>
            <span>{runs.length} sample runs</span>
          </div>
          <div className={styles.tableFrame}>
            <table className={styles.table} aria-label="Execution history">
              <thead><tr><th scope="col">Run</th><th scope="col">Status</th><th scope="col">Duration</th></tr></thead>
              <tbody>
                {runs.map(run => (
                  <tr key={run.id} aria-current={run.id === selectedRun ? "true" : undefined}>
                    <th scope="row">#{run.id}{run.id === selectedRun && <span className={styles.viewing}>Viewing</span>}</th>
                    <td>
                      <span className={`${styles.historyStatus} ${run.reproduced ? styles.reproduced : styles.notReproduced}`}>
                        <span aria-hidden="true" />{run.reproduced ? "Bug reproduced" : "Not reproduced"}
                      </span>
                    </td>
                    <td>{run.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className={styles.actions}>
          <Link className={styles.secondaryButton} href={testHref}><Icon name="code" />View generated test</Link>
          <button ref={rerunButtonRef} className={styles.primaryButton} disabled={isRunning} onClick={rerunTest}>
            <Icon name="rerun" />{isRunning ? "Running test…" : "Rerun test"}
          </button>
        </footer>
        <p className={styles.liveStatus} role="status">{announcement}</p>
        <p className={styles.previewNote}>Frontend preview. Results are sample data; reruns are simulated and stay in this visit.</p>
      </main>
    </div>
  );
}
