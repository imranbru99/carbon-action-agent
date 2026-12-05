import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { markNoticesRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="In-app notes" lede="CARBON_WEEK writes here when you have asked to be told." />
      <SavedNote flag={one((await searchParams).saved)} text="Notices marked read." />
      {notices.some((notice) => !notice.read) ? (
        <form action={markNoticesRead} className="no-print">
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      <div className="stack" style={{ marginTop: "1rem" }}>
        {notices.length === 0 ? <p>No notices yet.</p> : null}
        {notices.map((notice) => (
          <article key={notice.id} className="panel">
            <p className="kicker">
              {formatDayTime(notice.createdAt)}
              {notice.read ? "" : " · unread"}
            </p>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
          </article>
        ))}
      </div>
    </>
  );
}
