"use client";

import ThemeToggle from "../../../theme/theme-toggle";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./generated-test.module.css";

export const generatedSource = `import { test, expect } from '@playwright/test';

test('cart persists after changing shipping country', async ({ page }) => {
  await page.goto('http://localhost:3000/sessions/new');

  // Replay the recorded steps.
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.getByRole('button', { name: 'Checkout', exact: true }).click();
  await page.getByLabel('Shipping country').selectOption('Canada');

  // The cart should retain its item.
  await expect(
    page.getByRole('button', { name: 'Cart (1)', exact: true }),
  ).toBeVisible();
});
`;

function SourceLine({ line }: { line: string }) {
  if (line.trimStart().startsWith("//")) return <span className={styles.comment}>{line}</span>;
  return line.split(/('[^']*'|\b(?:import|from|test|expect|async|await|true)\b)/g).map((part, index) => (
    <span key={index} className={part.startsWith("'") ? styles.string : /^(import|from|test|expect|async|await|true)$/.test(part) ? styles.keyword : undefined}>{part}</span>
  ));
}

export default function GeneratedTest({ sessionId }: { sessionId: string }) {
  const sessionPath = `/sessions/${encodeURIComponent(sessionId)}`;
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [generationFeedback, setGenerationFeedback] = useState("");
  const [copyFeedback, setCopyFeedback] = useState<{ message: string; attempt: number } | null>(null);
  const regenerationTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (regenerationTimer.current !== null) window.clearTimeout(regenerationTimer.current);
  }, []);

  async function copyTest() {
    try {
      await navigator.clipboard.writeText(generatedSource);
      setCopyFeedback(previous => ({ message: "Test copied to clipboard.", attempt: (previous?.attempt ?? 0) + 1 }));
    } catch {
      setCopyFeedback(previous => ({ message: "Couldn’t copy the test. Select the code and copy it manually.", attempt: (previous?.attempt ?? 0) + 1 }));
    }
  }

  function regenerateTest() {
    if (regenerationTimer.current !== null) return;
    setIsRegenerating(true);
    setCopyFeedback(null);
    setGenerationFeedback("Regenerating the local preview…");
    regenerationTimer.current = window.setTimeout(() => {
      regenerationTimer.current = null;
      setIsRegenerating(false);
      setGenerationFeedback("Preview regenerated using sample data.");
    }, 900);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/dashboard" className={styles.brand} aria-label="Repro home"><span className={styles.brandMark} aria-hidden="true"><i /><i /></span>Repro</Link>
          <nav aria-label="Main navigation"><ThemeToggle /><Link href="/dashboard">Dashboard</Link></nav>
        </div>
      </header>

      <main className={styles.main}>
        <Link className={styles.backLink} href={sessionPath}><span aria-hidden="true">←</span> Session #{sessionId}</Link>
        <div className={styles.intro}>
          <div><h1>Generated test</h1><p>A regression test based on your recording and expected behavior.</p></div>
          <span className={styles.workflow}>Record <span aria-hidden="true">/</span> Describe <span aria-hidden="true">/</span> <b>Generate test</b></span>
        </div>

        <section className={styles.success} aria-labelledby="generation-heading">
          <span className={styles.check} aria-hidden="true">✓</span>
          <div><h2 id="generation-heading">Test generated successfully</h2><p>Cart persists after changing shipping country</p></div>
          <span className={styles.ready}>Ready to inspect</span>
        </section>

        <section className={styles.editor} aria-labelledby="filename">
          <div className={styles.editorHeader}>
            <h2 id="filename"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 2.5h6l4 4v11H5zM11 2.5v4h4" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>reproduction.spec.ts</h2>
            <div className={styles.editorActions}><span>TypeScript</span><button className={styles.copyButton} aria-label="Copy test" onClick={copyTest}>Copy</button></div>
          </div>
          <div role="region" aria-label="Generated Playwright test" tabIndex={0} className={styles.codeScroll}>
            <pre className={styles.code}><code>{generatedSource.trimEnd().split("\n").map((line, index) => (
              <span key={index} className={`${styles.line} ${index >= 10 && index <= 13 ? styles.assertion : ""}`}><span className={styles.lineNumber} aria-hidden="true">{index + 1}</span><SourceLine line={line} />{"\n"}</span>
            ))}</code></pre>
          </div>
          <div className={styles.editorFooter}><span>Read-only generated source</span><span><span className={styles.assertionKey} aria-hidden="true" /> Regression assertion</span></div>
        </section>

        <section className={styles.details} aria-labelledby="details-heading">
          <h2 id="details-heading">AI generation details</h2>
          <dl className={styles.metrics}>
            <div><dt>Input tokens</dt><dd>1,240</dd></div>
            <div><dt>Output tokens</dt><dd>410</dd></div>
            <div><dt>Latency</dt><dd>1.8 <span>seconds</span></dd></div>
          </dl>
        </section>

        <div className={styles.actions}>
          <button className={styles.secondaryButton} onClick={regenerateTest} disabled={isRegenerating} aria-busy={isRegenerating}>{isRegenerating ? "Regenerating preview" : "Regenerate test"}</button>
          <Link className={styles.primaryButton} href={`${sessionPath}/results`}><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="m5 3 8 5-8 5z" /></svg>Run test</Link>
        </div>
        <p className={styles.feedback} role="status" aria-atomic="true">
          {generationFeedback && <span>{generationFeedback}</span>}
          {copyFeedback && <span key={copyFeedback.attempt}>{copyFeedback.message}</span>}
        </p>
        <p className={styles.previewNote}>Local preview. Regeneration uses sample data; running opens the results preview.</p>
      </main>
    </div>
  );
}
