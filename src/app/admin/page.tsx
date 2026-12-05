import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { actionsEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Yard" };

export default async function AdminHomePage() {
  const user = await requireDesk();
  const [people, entries, pending, cuts, enabled] = await Promise.all([
    prisma.user.count(),
    prisma.entry.count(),
    prisma.job.count({ where: { status: "pending", type: "CARBON_WEEK" } }),
    prisma.weekAction.count(),
    actionsEnabled(),
  ]);
  const stats = [
    ["People", people],
    ["Entries", entries],
    ["Queued weeks", pending],
    ["Stored cuts", cuts],
  ];
  return (
    <>
      <PageIntro
        kicker="Yard office"
        title={`Signed in as ${user.role.toLowerCase()}.`}
        lede={enabled ? "actionsEnabled is on. CARBON_WEEK may store a cut." : "actionsEnabled is off. Jobs will not write a WeekAction."}
      />
      <div className="stat-row">
        {stats.map(([label, value]) => (
          <article key={label} className="stat">
            <span className="muted">{label}</span>
            <b>{value}</b>
          </article>
        ))}
      </div>
      <p className="actions" style={{ marginTop: "1rem" }}>
        <Link className="btn" href="/admin/jobs">
          Job queue
        </Link>
        <Link className="btn btn-ghost" href="/admin/factors">
          Factors
        </Link>
        <Link className="btn btn-ghost" href="/admin/settings">
          Settings
        </Link>
      </p>
      {user.role === "STAFF" ? (
        <p className="rule">Staff can edit logs, factors, and content. Staff cannot edit roles or delete accounts.</p>
      ) : null}
    </>
  );
}
