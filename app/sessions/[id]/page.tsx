import type { Metadata } from "next";
import SessionReview from "./SessionReview";
import { decodeSessionId } from "@/lib/session-id";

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
  return <SessionReview key={id} sessionId={decodeSessionId(id)} />;
}
