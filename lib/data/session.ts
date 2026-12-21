import type { ExecutionOutcome } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { isRecordedEvent } from "@/lib/schemas/recording";

export async function getRecordingSession(id: string) {
  try {
    const session = await prisma.recordingSession.findUnique({
      where: { id },
      select: {
        id: true,
        sessionNumber: true,
        durationMs: true,
        events: true,
        bugReport: { select: { title: true, observedBehavior: true, expectedBehavior: true } },
      },
    });
    if (!session) return null;
    const { events } = session;
    if (!Array.isArray(events) || !events.every(isRecordedEvent)) {
      return { error: "This recording contains unreadable events." };
    }
    return { ...session, events };
  } catch (error: unknown) {
    console.error("Failed to fetch recording session:", error);
    return { error: "Failed to fetch recording. Please try again." };
  }
}

const outcomeLabels = {
  BUG_REPRODUCED: "Bug reproduced",
  NOT_REPRODUCED: "Not reproduced",
  EXECUTION_ERROR: "Execution error",
} as const satisfies Record<ExecutionOutcome, string>;

export type DashboardSession = {
  id: string;
  number: string;
  title: string;
  created: string;
  testCount: number;
  status: (typeof outcomeLabels)[ExecutionOutcome] | "Draft" | "Generation failed" | "Test generated";
  href: string;
};

export async function getAllRecordingSessions(): Promise<DashboardSession[] | { error: string }> {
  try {
    const sessions = await prisma.recordingSession.findMany({
      orderBy: [{ createdAt: "desc" }, { sessionNumber: "desc" }],
      select: {
        id: true,
        sessionNumber: true,
        createdAt: true,
        bugReport: { select: { title: true } },
        _count: { select: { tests: true } },
        generationAttempts: {
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 1,
          select: { error: true, schemaValid: true },
        },
        tests: {
          orderBy: { version: "desc" },
          take: 1,
          select: {
            executions: {
              orderBy: [{ completedAt: "desc" }, { runNumber: "desc" }],
              take: 1,
              select: { outcome: true },
            },
          },
        },
      },
    });

    return sessions.map((session): DashboardSession => {
      const test = session.tests[0];
      const run = test?.executions[0];
      const attempt = session.generationAttempts[0];
      const path = `/sessions/${encodeURIComponent(session.id)}`;
      let status: DashboardSession["status"] = "Draft";
      if (run) status = outcomeLabels[run.outcome];
      else if (test) status = "Test generated";
      else if (attempt?.error || attempt?.schemaValid === false) status = "Generation failed";

      return {
        id: session.id,
        number: String(session.sessionNumber).padStart(4, "0"),
        title: session.bugReport?.title.trim() || "Untitled recording",
        created: session.createdAt.toISOString().slice(0, 10),
        testCount: session._count.tests,
        status,
        href: run ? `${path}/results` : test ? `${path}/test` : path,
      };
    });
  } catch (error: unknown) {
    console.error("Failed to fetch all recording sessions:", error);
    return { error: "Failed to fetch all recordings. Please try again." };
  }
}
