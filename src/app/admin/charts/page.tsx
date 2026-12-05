import { GramBars, PageIntro } from "@/components/bits";
import { weekBounds } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatGrams } from "@/lib/format";
import { weekSnapshot } from "@/lib/queries";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Charts" };

export default async function ChartsPage() {
  await requirePermission("entries.read.all");
  const { from, to } = weekBounds();
  const people = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  const snapshots = await Promise.all(people.map(async (person) => ({ person, snap: await weekSnapshot(person.id, from, to) })));
  return (
    <>
      <PageIntro kicker="This week" title="Household bars" lede="Each chart is one person’s current Monday-to-Sunday grams." />
      <div className="stack">
        {snapshots.map(({ person, snap }) => (
          <section key={person.id} className="panel">
            <h2>{person.name}</h2>
            <p className="muted">
              {snap.cut ? `${snap.cut.suggestion} ${formatGrams(snap.cut.grams)} CO2e.` : "No positive grams."}
            </p>
            <GramBars totals={snap.totals} winner={snap.cut?.activity} />
          </section>
        ))}
      </div>
    </>
  );
}
