import { notFound } from "next/navigation";
import { activityLabel } from "@/lib/activities";
import { CutCard } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, formatGrams } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Cut" };

export default async function AdminActionPage({ params }: Props) {
  await requirePermission("entries.read.all");
  const { id } = await params;
  const row = await prisma.weekAction.findUnique({ where: { id }, include: { user: true } });
  if (!row) notFound();
  return (
    <>
      <p className="kicker">
        {row.user.email} · {formatDay(row.from)} – {formatDay(row.to)}
      </p>
      <CutCard
        kicker="Stored cut"
        suggestion={row.suggestion}
        detail={`${activityLabel(row.activity)} · ${formatGrams(row.grams)} CO2e of ${formatGrams(row.totalGrams)} CO2e.`}
      />
    </>
  );
}
