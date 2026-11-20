import type { Metadata } from "next";
import { Suspense } from "react";
import ResultsWorkspace from "./results-workspace";
import { decodeSessionId } from "../../session-id";
import styles from "./results.module.css";

export const metadata: Metadata = {
  title: "Test results | Repro",
  description: "Inspect execution steps, assertion evidence, and previous test runs.",
};

type SessionResultsProps = {
  params: Promise<{ id: string }>;
};

async function SessionResults({ params }: SessionResultsProps) {
  const { id } = await params;
  return <ResultsWorkspace key={id} sessionId={decodeSessionId(id)} />;
}

export default function SessionResultsPage({ params }: SessionResultsProps) {
  return (
    <Suspense fallback={<p className={styles.loading} role="status">Loading test results…</p>}>
      <SessionResults params={params} />
    </Suspense>
  );
}
