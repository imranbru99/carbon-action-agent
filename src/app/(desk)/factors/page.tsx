import { ACTIVITIES, ACTIVITY_META } from "@/lib/activities";
import { PageIntro } from "@/components/bits";
import { loadFactors } from "@/lib/queries";
import { requireUser } from "@/server/session";

export const metadata = { title: "Factors" };

export default async function FactorsPage() {
  await requireUser();
  const factors = await loadFactors();
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Grams per unit"
        lede="These integers are what the ledger multiplies by. Only the yard can change them."
      />
      <table className="ledger">
        <thead>
          <tr>
            <th>Activity</th>
            <th>Unit</th>
            <th>Grams</th>
          </tr>
        </thead>
        <tbody>
          {ACTIVITIES.map((activity) => {
            const row = factors.find((factor) => factor.activity === activity);
            return (
              <tr key={activity}>
                <td>{ACTIVITY_META[activity].label}</td>
                <td>{ACTIVITY_META[activity].unit}</td>
                <td>{row ? row.gramsPerUnit.toLocaleString("en-GB") : "Missing"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
