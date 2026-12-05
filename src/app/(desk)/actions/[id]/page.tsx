import { notFound, redirect } from "next/navigation";
import { activityLabel } from "@/lib/activities";
import { canViewEntry } from "@/lib/access";
import { CutCard } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { prisma } from "@/lib/db";
import { formatDay, formatGrams } from "@/lib/format";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Stored cut" };

export default async function ActionDetailPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const row = await prisma.weekAction.findUnique({ where: { id }, include: { user: true } });
  if (!row) notFound();
  if (!canViewEntry(user, row.userId)) redirect("/forbidden");
  return (
    <>
      <p className="kicker">
        {row.user.name} · {formatDay(row.from)} – {formatDay(row.to)}
      </p>
      <CutCard
        kicker="Stored by CARBON_WEEK"
        suggestion={row.suggestion}
        detail={`${activityLabel(row.activity)} was the largest share at ${formatGrams(row.grams)} CO2e. The week total stored with it was ${formatGrams(row.totalGrams)} CO2e. This is a cut, not a credit.`}
      />
      <p className="actions" style={{ marginTop: "0.8rem" }}>
        <PrintButton />
      </p>
    </>
  );
}
