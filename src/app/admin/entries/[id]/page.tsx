import Link from "next/link";
import { notFound } from "next/navigation";
import { activityLabel } from "@/lib/activities";
import { prisma } from "@/lib/db";
import { formatDay, formatGrams, formatQuantity } from "@/lib/format";
import { gramsForEntry, loadFactors } from "@/lib/queries";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Entry" };

export default async function AdminEntryPage({ params }: Props) {
  await requirePermission("entries.read.all");
  const { id } = await params;
  const entry = await prisma.entry.findUnique({ where: { id }, include: { user: true } });
  if (!entry) notFound();
  const grams = gramsForEntry(entry, await loadFactors());
  return (
    <>
      <p className="kicker">{entry.user.email}</p>
      <h1>
        {activityLabel(entry.activity)} · {formatDay(entry.occurredOn)}
      </h1>
      <article className="panel">
        <p>
          {formatQuantity(entry.activity, entry.quantity)} · {formatGrams(grams)} CO2e
        </p>
        <p>{entry.note || "No note."}</p>
        <p className="muted">{entry.user.name}</p>
      </article>
      <p style={{ marginTop: "0.8rem" }}>
        <Link className="btn" href={`/entries/${entry.id}/edit`}>
          Edit in the book
        </Link>
      </p>
    </>
  );
}
