"use server"

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { RecordedEvent } from "../schemas/recording";

interface RecordingInput {
  events: RecordedEvent[];
  durationMs: number;
}


export async function createRecordingSession(recording: RecordingInput): Promise<{ error?: string | undefined }> {
  const { events, durationMs } = recording;

  if (
    !Array.isArray(events) ||
    events.length === 0 ||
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

  redirect(`/sessions/${session.id}`);
}