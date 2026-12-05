import { DEFAULT_FACTORS } from "@/lib/activities";
import { gramsFor } from "@/lib/carbon";

export const metadata = { title: "Method" };

export default function MethodPage() {
  const flightGrams = gramsFor(2, DEFAULT_FACTORS.flight);
  const carGrams = gramsFor(40, DEFAULT_FACTORS.car_km);
  return (
    <div className="wrap sheet prose">
      <p className="kicker">Method</p>
      <h1>Integer grams, then one category.</h1>
      <p>Each entry is its own product:</p>
      <p>
        <strong>grams = round(quantity × grams per unit)</strong>
      </p>
      <p>
        The week total is the sum of those integers. A half-kilometre row is rounded on its own, then added. The book does
        not round the week a second time.
      </p>
      <p>
        With the default flight factor, two flights are {flightGrams.toLocaleString("en-GB")} g. Forty car kilometres at{" "}
        {DEFAULT_FACTORS.car_km} g per kilometre are {carGrams.toLocaleString("en-GB")} g. The larger integer wins.
      </p>
      <p>
        If two categories land on the same integer, the book still names one cut. It prefers flights, then car kilometres,
        then meat meals, then power. That order is only a tie break.
      </p>
      <p>
        A week with no positive grams stores nothing. The job does not invent a habit, and it does not offer a credit to
        close the gap.
      </p>
      <h2>What the factors are</h2>
      <p>
        The seeded integers are household starting points: {DEFAULT_FACTORS.car_km} g per car kilometre,{" "}
        {DEFAULT_FACTORS.flight.toLocaleString("en-GB")} g per flight, {DEFAULT_FACTORS.meat_meal.toLocaleString("en-GB")} g
        per meat meal, and {DEFAULT_FACTORS.kwh} g per kilowatt-hour. They are not a certified inventory. Change them in
        settings if your household uses different whole numbers.
      </p>
    </div>
  );
}
