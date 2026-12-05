import { ACTIVITIES, ACTIVITY_META, DEFAULT_FACTORS } from "@/lib/activities";

export const metadata = { title: "Activities" };

const notes: Record<(typeof ACTIVITIES)[number], string> = {
  car_km: "Kilometres in a car you count as yours for the day. A number above 0, up to 1,500, with one decimal if you need it.",
  flight: "Count flights, not ticket prices. One to four flights on a row. The default factor is per flight, so two short flights outweigh a week of errands.",
  meat_meal: "One row is one or more meat meals. A plant plate is the suggested swap when this category is largest. It is not logged as its own activity.",
  kwh: "Kilowatt-hours from the meter or a bill you are willing to type. Above 0 and up to 400, with one decimal.",
};

export default function ActivitiesPage() {
  return (
    <div className="wrap sheet">
      <p className="kicker">Activities</p>
      <h1>What you can log</h1>
      <p className="lede">Dates cannot sit in the future. Notes are optional and stay on the row.</p>
      <div className="card-grid">
        {ACTIVITIES.map((activity) => (
          <article key={activity} className="card">
            <p className="kicker">{DEFAULT_FACTORS[activity].toLocaleString("en-GB")} g</p>
            <h2>{ACTIVITY_META[activity].label}</h2>
            <p>{notes[activity]}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
