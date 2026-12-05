import Link from "next/link";
import { activityLabel } from "@/lib/activities";
import { CutCard, GramBars, PageIntro } from "@/components/bits";
import { EntryTable } from "@/components/entry-table";
import { weekBounds } from "@/lib/dates";
import { formatDay, formatGrams } from "@/lib/format";
import { gramsForEntry, weekSnapshot } from "@/lib/queries";
import { actionsEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Ledger" };

export default async function LedgerPage() {
  const user = await requireUser();
  const { from, to } = weekBounds();
  const [{ entries, factors, totals, cut }, enabled] = await Promise.all([
    weekSnapshot(user.id, from, to),
    actionsEnabled(),
  ]);

  return (
    <>
      <PageIntro
        kicker={`${formatDay(from)} – ${formatDay(to)}`}
        title={`Hello, ${user.name.split(" ")[0]}.`}
        lede="Integer grams for this Monday-to-Sunday week. The card names one cut. It does not offer a credit."
      />
      {cut ? (
        <CutCard
          kicker="Live sum"
          suggestion={cut.suggestion}
          detail={
            cut.tied
              ? `${activityLabel(cut.activity)} ties another category at ${formatGrams(cut.grams)} CO2e. The book still names one cut. Week total ${formatGrams(cut.totalGrams)} CO2e.`
              : `${activityLabel(cut.activity)} is the largest share at ${formatGrams(cut.grams)} CO2e. The week total is ${formatGrams(cut.totalGrams)} CO2e.`
          }
        />
      ) : (
        <CutCard
          kicker="Live sum"
          suggestion="No cut yet"
          detail="Log a car trip, a flight, a meat meal, or kilowatt-hours. The week names a cut only when the grams are above zero."
        />
      )}
      {!enabled ? (
        <p className="note-warn" style={{ marginTop: "0.8rem" }}>
          actionsEnabled is off, so CARBON_WEEK will not store a cut. The live sum above is still arithmetic.
        </p>
      ) : null}
      <div className="split" style={{ marginTop: "1rem" }}>
        <section className="panel">
          <h2>This week</h2>
          <GramBars totals={totals} winner={cut?.activity} />
        </section>
        <section className="stack">
          {totals.map((row) => (
            <article key={row.activity} className={`stat${row.activity === cut?.activity ? " winner" : ""}`}>
              <span className="muted">{activityLabel(row.activity)}</span>
              <b>{formatGrams(row.grams)}</b>
            </article>
          ))}
        </section>
      </div>
      <div className="actions" style={{ margin: "1rem 0" }}>
        <Link className="btn" href="/entries/new">
          Log an activity
        </Link>
        <Link className="btn btn-ghost" href="/actions">
          Stored cuts
        </Link>
      </div>
      <h2>Rows inside this week</h2>
      {entries.length === 0 ? (
        <p>Nothing logged between these dates.</p>
      ) : (
        <EntryTable
          rows={entries.map((entry) => ({
            id: entry.id,
            activity: entry.activity,
            quantity: entry.quantity,
            occurredOn: entry.occurredOn,
            note: entry.note,
            grams: gramsForEntry(entry, factors),
            href: `/entries/${entry.id}`,
          }))}
        />
      )}
    </>
  );
}
