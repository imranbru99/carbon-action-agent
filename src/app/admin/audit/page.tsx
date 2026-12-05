import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { actor: { select: { name: true, email: true } } },
  });
  return (
    <>
      <PageIntro kicker="Trail" title="Audit log" />
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>Who</th>
            <th>Action</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDayTime(row.createdAt)}</td>
              <td>{row.actor?.name || "System"}</td>
              <td>
                {row.action}
                <br />
                <span className="muted">{row.entity}</span>
              </td>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
