import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, formatGrams } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Stored cuts" };

export default async function AdminActionsPage() {
  await requirePermission("entries.read.all");
  const rows = await prisma.weekAction.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { from: "desc" },
  });
  return (
    <>
      <PageIntro kicker="CARBON_WEEK" title="Stored cuts" lede="Each row is one category and one sentence. No credit is attached." />
      {rows.length === 0 ? <p>No WeekAction rows yet.</p> : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Week</th>
            <th>Person</th>
            <th>Suggestion</th>
            <th>Category grams</th>
            <th>Week grams</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/admin/actions/${row.id}`}>
                  {formatDay(row.from)} – {formatDay(row.to)}
                </Link>
              </td>
              <td>{row.user.name}</td>
              <td>{row.suggestion}</td>
              <td>{formatGrams(row.grams)}</td>
              <td>{formatGrams(row.totalGrams)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
