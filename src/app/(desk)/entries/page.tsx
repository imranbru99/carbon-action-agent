import Link from "next/link";
import { ACTIVITIES, activityLabel, isActivity } from "@/lib/activities";
import { entryWhere } from "@/lib/access";
import { PageIntro, SavedNote } from "@/components/bits";
import { EntryTable } from "@/components/entry-table";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { gramsForEntry, loadFactors } from "@/lib/queries";
import { requireUser } from "@/server/session";

export const metadata = { title: "Entries" };

export default async function EntriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const activity = one(query.activity);
  const where = {
    ...entryWhere(user),
    ...(isActivity(activity) ? { activity } : {}),
  };
  const [entries, factors] = await Promise.all([
    prisma.entry.findMany({
      where,
      include: { user: { select: { name: true } } },
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
      take: 80,
    }),
    loadFactors(),
  ]);

  return (
    <>
      <PageIntro kicker="Log" title="Every row" lede="Grams use the factors saved right now." />
      <SavedNote flag={one(query.saved)} text="The log was updated." />
      <p className="actions">
        <Link className="btn" href="/entries/new">
          New entry
        </Link>
        <Link className="nav-text" href="/entries">
          All
        </Link>
        {ACTIVITIES.map((item) => (
          <Link key={item} className="nav-text" href={`/entries?activity=${item}`}>
            {activityLabel(item)}
          </Link>
        ))}
      </p>
      {entries.length === 0 ? (
        <p>No rows match this filter.</p>
      ) : (
        <EntryTable
          showPerson={user.role !== "USER"}
          rows={entries.map((entry) => ({
            id: entry.id,
            activity: entry.activity,
            quantity: entry.quantity,
            occurredOn: entry.occurredOn,
            note: entry.note,
            grams: gramsForEntry(entry, factors),
            person: entry.user.name,
            href: `/entries/${entry.id}`,
          }))}
        />
      )}
    </>
  );
}
