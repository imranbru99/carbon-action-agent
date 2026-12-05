import Link from "next/link";
import { activityLabel } from "@/lib/activities";
import { formatDay, formatGrams, formatQuantity } from "@/lib/format";

export type EntryRow = {
  id: string;
  activity: string;
  quantity: number;
  occurredOn: Date;
  note: string;
  grams: number;
  person?: string;
  href: string;
};

export function EntryTable({ rows, showPerson = false }: { rows: EntryRow[]; showPerson?: boolean }) {
  if (rows.length === 0) return null;
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="ledger">
        <thead>
          <tr>
            <th>Date</th>
            {showPerson ? <th>Person</th> : null}
            <th>Activity</th>
            <th>Quantity</th>
            <th>Grams</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={row.href}>{formatDay(row.occurredOn)}</Link>
              </td>
              {showPerson ? <td>{row.person}</td> : null}
              <td>{activityLabel(row.activity)}</td>
              <td>{formatQuantity(row.activity, row.quantity)}</td>
              <td>{formatGrams(row.grams)}</td>
              <td>{row.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
