import { activityLabel } from "@/lib/activities";
import { PageIntro } from "@/components/bits";
import { daysBetween, weekBounds } from "@/lib/dates";
import { formatDay, formatGrams } from "@/lib/format";
import { gramsForEntry, weekSnapshot } from "@/lib/queries";
import { requireUser } from "@/server/session";

export const metadata = { title: "Seven days" };

export default async function WeekPage() {
  const user = await requireUser();
  const { from, to } = weekBounds();
  const { entries, factors } = await weekSnapshot(user.id, from, to);
  const days = daysBetween(from, to);
  return (
    <>
      <PageIntro
        kicker="Calendar"
        title="Seven days, gram by gram."
        lede="Each cell adds the integer grams of rows that fall on that date."
      />
      <div className="day-grid">
        {days.map((day) => {
          const rows = entries.filter((entry) => formatDay(entry.occurredOn) === formatDay(day));
          const grams = rows.reduce((sum, entry) => sum + gramsForEntry(entry, factors), 0);
          return (
            <article key={day.toISOString()} className="day">
              <span className="muted">{formatDay(day)}</span>
              <strong>{formatGrams(grams)}</strong>
              {rows.map((entry) => (
                <p key={entry.id} className="muted">
                  {activityLabel(entry.activity)}
                </p>
              ))}
            </article>
          );
        })}
      </div>
    </>
  );
}
