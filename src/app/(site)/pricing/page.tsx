import { prisma } from "@/lib/db";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap sheet">
      <p className="kicker">Pricing</p>
      <h1>Pay for the log, not for a tonne.</h1>
      <p className="lede">
        These prices are for the software: the household book, the export, and the yard desk. They are not a price for
        carbon credits, and checking out does not retire anything.
      </p>
      <div className="plan-grid">
        {plans.map((plan) => (
          <article key={plan.id} className={`card${plan.highlighted ? " winner" : ""}`}>
            <p className="kicker">{plan.highlighted ? "Usual household" : "Software"}</p>
            <h2>{plan.name}</h2>
            <p className="grams">
              {plan.price} <span style={{ fontSize: "1rem" }}>/ {plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
