import Link from "next/link";
import { EnqueueForm } from "@/components/admin-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { activePeople } from "@/lib/access";
import { isoDate, weekBounds } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDayTime, jobStatusLabel, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { runDueJobs } from "@/server/job-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } });
  const people = await activePeople();
  const { from, to } = weekBounds();
  const processed = one(query.processed);
  return (
    <>
      <PageIntro kicker="Queue" title="CARBON_WEEK" lede="The only job type is CARBON_WEEK. It stores one cut when actionsEnabled is on." />
      <SavedNote flag={one(query.saved)} text="Week queued." />
      {processed ? (
        <p className="note-ok" role="status">
          Processed {processed}. Completed {one(query.completed)}. Failed {one(query.failed)}.
        </p>
      ) : null}
      {can(actor, "jobs.process") ? (
        <div className="split">
          <EnqueueForm people={people} from={isoDate(from)} to={isoDate(to)} />
          <form action={runDueJobs} className="panel">
            <h2>Run the queue</h2>
            <p>Due pending jobs run now, up to 25.</p>
            <button className="btn" type="submit">
              Run due jobs
            </button>
          </form>
        </div>
      ) : null}
      <table className="ledger" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>When</th>
            <th>Type</th>
            <th>Status</th>
            <th>By</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <Link href={`/admin/jobs/${job.id}`}>{formatDayTime(job.createdAt)}</Link>
              </td>
              <td>{job.type}</td>
              <td>{jobStatusLabel(job.status)}</td>
              <td>{job.createdBy?.name || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
