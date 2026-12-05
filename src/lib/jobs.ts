import { isoDate, parseDay, weekBounds } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { applyCarbonWeek } from "@/lib/week-apply";

export function parseCarbonPayload(payload: string) {
  let data: { userId?: unknown; from?: unknown; to?: unknown };
  try {
    data = JSON.parse(payload) as { userId?: unknown; from?: unknown; to?: unknown };
  } catch {
    throw new Error("CARBON_WEEK payload is not valid JSON.");
  }
  if (typeof data.userId !== "string" || data.userId.length < 4) {
    throw new Error("CARBON_WEEK needs a userId.");
  }
  const from = typeof data.from === "string" ? parseDay(data.from) : null;
  const to = typeof data.to === "string" ? parseDay(data.to) : null;
  if (typeof data.from === "string" && !from) throw new Error("from must be YYYY-MM-DD.");
  if (typeof data.to === "string" && !to) throw new Error("to must be YYYY-MM-DD.");
  if (from && to && from.getTime() > to.getTime()) throw new Error("from is after to.");
  const range = weekBounds();
  return { userId: data.userId, from: from ?? range.from, to: to ?? range.to };
}

export async function enqueueCarbonWeek(userId: string, createdById: string, from: Date, to: Date) {
  const fromIso = isoDate(from);
  const toIso = isoDate(to);
  const pending = await prisma.job.findMany({
    where: { type: "CARBON_WEEK", status: "pending" },
    select: { payload: true },
  });
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { userId?: string; from?: string; to?: string };
      return parsed.userId === userId && parsed.from === fromIso && parsed.to === toIso;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "CARBON_WEEK",
      payload: JSON.stringify({ userId, from: fromIso, to: toIso }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "CARBON_WEEK") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseCarbonPayload(payload);
  return applyCarbonWeek(parsed.userId, parsed.from, parsed.to, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
