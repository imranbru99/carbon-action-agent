import Link from "next/link";
import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Inbox" title="Contact messages" />
      <SavedNote flag={one((await searchParams).saved)} text="Message removed." />
      {rows.length === 0 ? <p>The inbox is empty.</p> : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>From</th>
            <th>Subject</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDayTime(row.createdAt)}</td>
              <td>{row.name}</td>
              <td>
                <Link href={`/admin/messages/${row.id}`}>{row.subject}</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
