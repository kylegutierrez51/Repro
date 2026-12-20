"use server"

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isRecordedEvent, type RecordedEvent } from "../schemas/recording";
import type { BugReport } from "../schemas/bug-report";

interface RecordingInput {
  events: RecordedEvent[];
  durationMs: number;
}


export async function createRecordingSession(recording: RecordingInput): Promise<{ error?: string | undefined }> {
  const { events, durationMs } = recording;

  if (
    !Array.isArray(events) ||
    events.length === 0 ||
    !events.every(isRecordedEvent) ||
    !Number.isSafeInteger(durationMs) ||
    durationMs < 0
  ) {
    return { error: "Invalid recording data." };
  }

  let session;

  try {
    session = await prisma.recordingSession.create({
      data: {
        durationMs,
        events,
      },
      select: {
        id: true
      }
    });
  } catch (error: unknown) {
    console.error("Failed to create recording session:", error);
    return { error: "Failed to save recording. Please try again." };
  }

  revalidatePath("/dashboard");
  redirect(`/sessions/${session.id}`);
}

export async function saveBugReport(sessionId: string, report: BugReport, intent: "draft" | "generate") {
  if (!sessionId || typeof sessionId !== "string" ||
      (intent !== "draft" && intent !== "generate") ||
      typeof report?.title !== "string" || typeof report.observedBehavior !== "string" ||
      typeof report.expectedBehavior !== "string") {
    return { error: "Invalid bug report." };
  }
  const data = {
    title: report.title.trim(),
    observedBehavior: report.observedBehavior.trim(),
    expectedBehavior: report.expectedBehavior.trim(),
  };
  if (!Object.values(data).some(Boolean)) return { error: "Enter at least one detail to save a draft." };
  if (intent === "generate" && !Object.values(data).every(Boolean)) {
    return { error: "Complete all three bug details before generating a test." };
  }

  try {
    await prisma.bugReport.upsert({
      where: { sessionId },
      create: { sessionId, ...data },
      update: data,
    });
  } catch (error) {
    console.error("Failed to save bug report:", error);
    return { error: "Couldn’t save the bug report. Please try again." };
  }

  const path = `/sessions/${encodeURIComponent(sessionId)}`;
  revalidatePath("/dashboard");
  revalidatePath(path);
  if (intent === "generate") redirect(`${path}/test`);
  return { saved: true };
}
