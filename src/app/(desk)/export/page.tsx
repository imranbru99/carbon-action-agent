import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.entries");
  return (
    <>
      <PageIntro
        kicker="Export"
        title="Download the rows."
        lede="The file uses the factors saved at the moment you download it. Grams are whole numbers."
      />
      <div className="card-grid">
        <article className="card">
          <h2>Your rows</h2>
          <p>Date, activity, quantity, unit, grams, note, and email.</p>
          <Link className="btn" href="/api/entries/export?scope=own">
            Download your CSV
          </Link>
        </article>
        {all ? (
          <article className="card">
            <h2>Every household</h2>
            <p>The same columns for every person on this install.</p>
            <Link className="btn" href="/api/entries/export?scope=all">
              Download all rows
            </Link>
          </article>
        ) : (
          <article className="card">
            <h2>Every household</h2>
            <p>That download needs the export permission. Your own file is still available.</p>
          </article>
        )}
      </div>
    </>
  );
}
