import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { canEditEntry, canViewEntry } from "@/lib/access";
import { activityLabel } from "@/lib/activities";
import { deleteEntry } from "@/server/entry-actions";
import { prisma } from "@/lib/db";
import { entryTitle, formatGrams, one } from "@/lib/format";
import { gramsForEntry, loadFactors } from "@/lib/queries";
import { requireUser } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const entry = await prisma.entry.findUnique({ where: { id } });
  return { title: entry ? activityLabel(entry.activity) : "Entry" };
}

export default async function EntryDetailPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const entry = await prisma.entry.findUnique({ where: { id }, include: { user: true } });
  if (!entry) notFound();
  if (!canViewEntry(user, entry.userId)) redirect("/forbidden");
  const factors = await loadFactors();
  const grams = gramsForEntry(entry, factors);
  const error = one(query.error);
  const errorText =
    error === "confirm" ? "Tick the box before removing a row." : error ? "That action did not complete." : "";

  return (
    <>
      <p className="kicker">{entry.user.name}</p>
      <h1>{entryTitle(entry.activity, entry.quantity, entry.occurredOn)}</h1>
      <SavedNote flag={one(query.saved)} text="Saved." />
      <ErrorNote text={errorText} />
      <article className="panel">
        <p className="grams">{formatGrams(grams)} CO2e</p>
        <p>{entry.note || "No note on this row."}</p>
        <p className="muted">Grams follow the factor saved today. A later factor change redraws this number.</p>
      </article>
      {canEditEntry(user, entry.userId) ? (
        <div className="stack" style={{ marginTop: "1rem" }}>
          <p className="actions">
            <Link className="btn" href={`/entries/${entry.id}/edit`}>
              Edit
            </Link>
          </p>
          <form action={deleteEntry} className="panel">
            <input type="hidden" name="id" value={entry.id} />
            <label className="choice">
              <input type="checkbox" name="confirm" />
              <span>Remove this row from the log.</span>
            </label>
            <button className="btn btn-quiet" type="submit">
              Remove row
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
