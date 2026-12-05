import { activityLabel } from "@/lib/activities";
import { writeAudit } from "@/lib/audit";
import { weekCut, totalsByActivity } from "@/lib/carbon";
import { isoDate, startOfDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatGrams } from "@/lib/format";
import { actionsEnabled } from "@/lib/settings";

export async function applyCarbonWeek(userId: string, from: Date, to: Date, actorId: string | null) {
  if (!(await actionsEnabled())) {
    return "actionsEnabled is off. No WeekAction was written.";
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("That person is not on this install.");

  const windowFrom = startOfDay(from);
  const windowTo = startOfDay(to);
  const [entries, factors] = await Promise.all([
    prisma.entry.findMany({
      where: { userId, occurredOn: { gte: windowFrom, lte: windowTo } },
    }),
    prisma.factor.findMany(),
  ]);

  const cut = weekCut(totalsByActivity(entries, factors));
  if (!cut) {
    return `No positive grams between ${isoDate(windowFrom)} and ${isoDate(windowTo)}. No WeekAction written.`;
  }

  const saved = await prisma.weekAction.upsert({
    where: { userId_from_to: { userId, from: windowFrom, to: windowTo } },
    create: {
      userId,
      activity: cut.activity,
      grams: cut.grams,
      totalGrams: cut.totalGrams,
      suggestion: cut.suggestion,
      from: windowFrom,
      to: windowTo,
    },
    update: {
      activity: cut.activity,
      grams: cut.grams,
      totalGrams: cut.totalGrams,
      suggestion: cut.suggestion,
    },
  });

  if (user.notifyOnAction) {
    await prisma.notification.create({
      data: {
        userId,
        title: "The week named a cut",
        body: `${activityLabel(cut.activity)} is the largest share at ${formatGrams(cut.grams)} CO2e. ${cut.suggestion}`,
      },
    });
  }

  await writeAudit(
    actorId,
    "week.apply",
    "WeekAction",
    saved.id,
    `${cut.activity} ${cut.grams} g. ${cut.suggestion}`,
  );

  return `${activityLabel(cut.activity)} · ${formatGrams(cut.grams)} CO2e · ${cut.suggestion}`;
}
