import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { EntryTable } from "@/components/entry-table";
import { prisma } from "@/lib/db";
import { gramsForEntry, loadFactors } from "@/lib/queries";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All entries" };

export default async function AdminEntriesPage() {
  await requirePermission("entries.read.all");
  const [entries, factors] = await Promise.all([
    prisma.entry.findMany({
      include: { user: { select: { name: true } } },
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
      take: 100,
    }),
    loadFactors(),
  ]);
  return (
    <>
      <PageIntro kicker="Yard" title="Every household row" />
      <EntryTable
        showPerson
        rows={entries.map((entry) => ({
          id: entry.id,
          activity: entry.activity,
          quantity: entry.quantity,
          occurredOn: entry.occurredOn,
          note: entry.note,
          grams: gramsForEntry(entry, factors),
          person: entry.user.name,
          href: `/admin/entries/${entry.id}`,
        }))}
      />
      <p style={{ marginTop: "1rem" }}>
        <Link className="btn" href="/entries/new">
          Add a row
        </Link>
      </p>
    </>
  );
}
