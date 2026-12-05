import Link from "next/link";
import { activityLabel } from "@/lib/activities";
import { seesAllEntries } from "@/lib/access";
import { CutCard, PageIntro, SavedNote, ErrorNote } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { weekBounds } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay, formatGrams, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { weekSnapshot } from "@/lib/queries";
import { actionsEnabled } from "@/lib/settings";
import { queueMyWeek } from "@/server/entry-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Cuts" };

export default async function ActionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const { from, to } = weekBounds();
  const [{ cut }, enabled, stored] = await Promise.all([
    weekSnapshot(user.id, from, to),
    actionsEnabled(),
    prisma.weekAction.findMany({
      where: seesAllEntries(user) ? {} : { userId: user.id },
      include: { user: { select: { name: true } } },
      orderBy: { from: "desc" },
      take: 20,
    }),
  ]);

  return (
    <>
      <PageIntro
        kicker="Action list"
        title="One cut, not a catalogue."
        lede="The live card uses today’s factors. Stored rows are what CARBON_WEEK wrote."
      />
      <SavedNote flag={one(query.saved)} text="CARBON_WEEK is queued for your current week." />
      <ErrorNote text={one(query.error) === "queued" ? "That week is already queued." : ""} />
      {cut ? (
        <CutCard
          kicker="Live"
          suggestion={cut.suggestion}
          detail={`${activityLabel(cut.activity)} · ${formatGrams(cut.grams)} CO2e. Week total ${formatGrams(cut.totalGrams)} CO2e.`}
        />
      ) : (
        <CutCard kicker="Live" suggestion="No cut yet" detail="The current week has no positive grams." />
      )}
      <div className="actions" style={{ margin: "0.8rem 0" }}>
        <PrintButton label="Print the cut" />
        {can(user, "jobs.process") ? (
          <form action={queueMyWeek}>
            <button className="btn" type="submit">
              Queue CARBON_WEEK
            </button>
          </form>
        ) : (
          <p className="muted">A yard admin runs CARBON_WEEK to store this cut.</p>
        )}
      </div>
      {!enabled ? <p className="note-warn">actionsEnabled is off. Queued jobs will not write a WeekAction.</p> : null}
      <h2>Stored cuts</h2>
      {stored.length === 0 ? (
        <p>No WeekAction is stored yet.</p>
      ) : (
        <table className="ledger">
          <thead>
            <tr>
              <th>Week</th>
              <th>Person</th>
              <th>Cut</th>
              <th>Grams</th>
            </tr>
          </thead>
          <tbody>
            {stored.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/actions/${row.id}`}>
                    {formatDay(row.from)} – {formatDay(row.to)}
                  </Link>
                </td>
                <td>{row.user.name}</td>
                <td>{row.suggestion}</td>
                <td>{formatGrams(row.grams)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
