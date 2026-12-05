import Link from "next/link";
import { ACTIVITIES, ACTIVITY_META, DEFAULT_FACTORS } from "@/lib/activities";
import { totalsByActivity, weekCut } from "@/lib/carbon";
import { prisma } from "@/lib/db";
import { formatGrams } from "@/lib/format";
import { CutCard, GramBars } from "@/components/bits";

const sampleEntries = [
  { activity: "flight", quantity: 2 },
  { activity: "car_km", quantity: 40 },
  { activity: "meat_meal", quantity: 3 },
  { activity: "kwh", quantity: 22 },
];

export default async function HomePage() {
  const factors = ACTIVITIES.map((activity) => ({ activity, gramsPerUnit: DEFAULT_FACTORS[activity] }));
  const totals = totalsByActivity(sampleEntries, factors);
  const cut = weekCut(totals);
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="wrap sheet">
      <section className="hero">
        <div>
          <p className="kicker">Household gram book</p>
          <h1>Name the loudest slice of the week.</h1>
          <p className="lede">
            Log car kilometres, flights, meat meals, and kilowatt-hours. Factors in settings turn each row into whole
            grams of CO2e. The week then suggests one cut: one fewer flight, or a transit day.
          </p>
          <p className="actions">
            <Link className="btn" href="/register">
              Open a week book
            </Link>
            <Link className="btn btn-ghost" href="/method">
              See the arithmetic
            </Link>
          </p>
          <div className="rule">
            <strong>No carbon credits.</strong> Low Watt Week does not sell, retire, or broker credits. The suggestion is a
            change in what you logged.
          </div>
        </div>
        {cut ? (
          <CutCard
            kicker="Sample week"
            suggestion={cut.suggestion}
            detail={`Using the default factors, flights are ${formatGrams(cut.grams)} CO2e and the sample total is ${formatGrams(cut.totalGrams)} CO2e. This card is an example, not a live household.`}
          />
        ) : null}
      </section>

      <section className="stack" style={{ marginTop: "1.5rem" }}>
        <h2>Four things a person can count</h2>
        <GramBars totals={totals} winner={cut?.activity} />
        <div className="card-grid">
          {ACTIVITIES.map((activity) => (
            <article key={activity} className="card">
              <p className="kicker">{ACTIVITY_META[activity].unit}</p>
              <h3>{ACTIVITY_META[activity].label}</h3>
              <p>
                Default factor {DEFAULT_FACTORS[activity].toLocaleString("en-GB")} g CO2e per {ACTIVITY_META[activity].unit}.
                The yard can replace that integer.
              </p>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "2rem" }}>
        <h2>What households say about the cut</h2>
        <div className="card-grid">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="card">
              <p className="quote">“{quote.quote}”</p>
              <p>
                <strong>{quote.name}</strong>
                <br />
                <span className="muted">{quote.role}</span>
              </p>
            </blockquote>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "2rem" }}>
        <h2>The price is for the log</h2>
        <div className="plan-grid">
          {plans.map((plan) => (
            <article key={plan.id} className={`card${plan.highlighted ? " winner" : ""}`}>
              <p className="kicker">{plan.period}</p>
              <h3>{plan.name}</h3>
              <p className="grams">{plan.price}</p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p className="actions" style={{ marginTop: "1rem" }}>
          <Link className="btn btn-ghost" href="/pricing">
            Compare plans
          </Link>
          <Link className="btn btn-ghost" href="/no-credits">
            Why there is no checkout for credits
          </Link>
        </p>
      </section>
    </div>
  );
}
