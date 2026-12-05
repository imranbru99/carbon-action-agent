import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDayTime, jobStatusLabel } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params }: Props) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <p className="kicker">{jobStatusLabel(job.status)}</p>
      <h1>{job.type}</h1>
      <article className="panel stack">
        <p>Queued {formatDayTime(job.createdAt)} by {job.createdBy?.name || "unknown"}.</p>
        <p>Attempts: {job.attempts}</p>
        <h2>Payload</h2>
        <pre>{job.payload}</pre>
        {job.result ? (
          <>
            <h2>Result</h2>
            <p>{job.result}</p>
          </>
        ) : null}
        {job.lastError ? (
          <>
            <h2>Error</h2>
            <p className="note-bad">{job.lastError}</p>
          </>
        ) : null}
      </article>
    </>
  );
}
