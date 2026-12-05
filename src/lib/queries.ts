import { gramsFor, totalsByActivity, weekCut } from "@/lib/carbon";
import { startOfDay } from "@/lib/dates";
import { prisma } from "@/lib/db";

export async function loadFactors() {
  return prisma.factor.findMany();
}

export async function weekSnapshot(userId: string, from: Date, to: Date) {
  const windowFrom = startOfDay(from);
  const windowTo = startOfDay(to);
  const [entries, factors] = await Promise.all([
    prisma.entry.findMany({
      where: { userId, occurredOn: { gte: windowFrom, lte: windowTo } },
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
    }),
    loadFactors(),
  ]);
  const totals = totalsByActivity(entries, factors);
  return { entries, factors, totals, cut: weekCut(totals), from: windowFrom, to: windowTo };
}

export function gramsForEntry(
  entry: { activity: string; quantity: number },
  factors: { activity: string; gramsPerUnit: number }[],
) {
  const factor = factors.find((row) => row.activity === entry.activity);
  return gramsFor(entry.quantity, factor?.gramsPerUnit ?? 0);
}
