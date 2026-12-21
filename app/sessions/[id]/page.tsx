import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SessionReview from "./SessionReview";
import { decodeSessionId } from "@/lib/session-id";
import { getRecordingSession } from "@/lib/data/session";
import styles from "./review.module.css";

export const metadata: Metadata = {
  title: "Review recording | Repro",
  description: "Review recorded actions and describe the bug before generating a regression test.",
};

export default async function SessionReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getRecordingSession(decodeSessionId(id));
  if (!session) notFound();
  if ("error" in session) {
    return (
      <main className={styles.main}>
        <p role="alert">{session.error}</p>
        <Link className={styles.backLink} href="/dashboard">Return to dashboard</Link>
      </main>
    );
  }
  return <SessionReview key={session.id} session={session} />;
}
