import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="Every household note" />
      <div className="stack">
        {rows.map((row) => (
          <article key={row.id} className="panel">
            <p className="kicker">
              {row.user.name} · {formatDayTime(row.createdAt)}
              {row.read ? "" : " · unread"}
            </p>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
          </article>
        ))}
      </div>
    </>
  );
}
