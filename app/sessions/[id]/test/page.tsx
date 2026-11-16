import type { Metadata } from "next";
import { Suspense } from "react";
import GeneratedTest from "./generated-test";
import styles from "./generated-test.module.css";

export const metadata: Metadata = {
  title: "Generated test | Repro",
  description: "Inspect the Playwright regression test generated from your recording.",
};

type SessionPageProps = { params: Promise<{ id: string }> };

async function SessionTest({ params }: SessionPageProps) {
  const { id } = await params;
  // This Next.js build supplies the encoded path segment as the param value.
  let sessionId = id;
  try {
    sessionId = decodeURIComponent(id);
  } catch {
    // Keep malformed escapes readable; the client safely encodes link targets.
  }
  return <GeneratedTest sessionId={sessionId} />;
}

export default function GeneratedTestPage({ params }: SessionPageProps) {
  return (
    <Suspense fallback={<main className={styles.loading} aria-busy="true">Loading generated test…</main>}>
      <SessionTest params={params} />
    </Suspense>
  );
}
