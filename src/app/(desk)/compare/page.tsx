import { activityLabel } from "@/lib/activities";
import { CutCard, GramBars, PageIntro } from "@/components/bits";
import { weekBounds } from "@/lib/dates";
import { formatGrams } from "@/lib/format";
import { weekSnapshot } from "@/lib/queries";
import { requireUser } from "@/server/session";

export const metadata = { title: "Compare" };

export default async function ComparePage() {
  const user = await requireUser();
  const { from, to } = weekBounds();
  const { totals, cut } = await weekSnapshot(user.id, from, to);
  const widest = Math.max(...totals.map((row) => row.grams), 1);
  return (
    <>
      <PageIntro
        kicker="Compare"
        title="Which slice is loudest?"
        lede="Bar length is relative to the largest category. The number beside each bar is the integer grams."
      />
      <GramBars totals={totals} winner={cut?.activity} />
      {cut ? (
        <div style={{ marginTop: "1rem" }}>
          <CutCard
            kicker="The single cut"
            suggestion={cut.suggestion}
            detail={`${activityLabel(cut.activity)} leads at ${formatGrams(cut.grams)} CO2e, against a week of ${formatGrams(cut.totalGrams)} CO2e. The longest bar is ${Math.round((cut.grams / widest) * 100)}% of the tallest slice.`}
          />
        </div>
      ) : (
        <p>Log something this week before a comparison can name a winner.</p>
      )}
    </>
  );
}
