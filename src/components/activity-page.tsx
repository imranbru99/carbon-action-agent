import Link from "next/link";
import { ACTIVITY_META, type Activity } from "@/lib/activities";
import { entryWhere } from "@/lib/access";
import { gramsFor } from "@/lib/carbon";
import { prisma } from "@/lib/db";
import { PageIntro } from "@/components/bits";
import { EntryTable } from "@/components/entry-table";
import { requireUser } from "@/server/session";

export async function ActivityPage({ activity }: { activity: Activity }) {
  const user = await requireUser();
  const meta = ACTIVITY_META[activity];
  const [factor, entries] = await Promise.all([
    prisma.factor.findUnique({ where: { activity } }),
    prisma.entry.findMany({
      where: { ...entryWhere(user), activity },
      include: { user: { select: { name: true } } },
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
      take: 40,
    }),
  ]);
  const gramsPerUnit = factor?.gramsPerUnit ?? 0;

  return (
    <>
      <PageIntro
        kicker={meta.label}
        title={meta.noun}
        lede={`Each row is multiplied by ${gramsPerUnit.toLocaleString("en-GB")} g CO2e per ${meta.unit}, then rounded to a whole gram.`}
      />
      <p className="actions">
        <Link className="btn" href={`/entries/new?activity=${activity}`}>
          Log {meta.noun}
        </Link>
        <Link className="btn btn-ghost" href="/factors">
          See every factor
        </Link>
      </p>
      {entries.length === 0 ? (
        <div className="panel">
          <p>Nothing is logged here yet.</p>
        </div>
      ) : (
        <EntryTable
          showPerson={user.role !== "USER"}
          rows={entries.map((entry) => ({
            id: entry.id,
            activity: entry.activity,
            quantity: entry.quantity,
            occurredOn: entry.occurredOn,
            note: entry.note,
            grams: gramsFor(entry.quantity, gramsPerUnit),
            person: entry.user.name,
            href: `/entries/${entry.id}`,
          }))}
        />
      )}
    </>
  );
}
