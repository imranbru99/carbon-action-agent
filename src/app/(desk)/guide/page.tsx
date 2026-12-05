import { PageIntro } from "@/components/bits";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <>
      <PageIntro kicker="Guide" title="How to use the book" />
      <div className="stack prose">
        <section className="panel">
          <h2>Log the thing you can count</h2>
          <p>Car kilometres, flights, meat meals, kilowatt-hours. One date per row. Leave a note if the number needs a place name.</p>
        </section>
        <section className="panel">
          <h2>Read one sentence</h2>
          <p>The largest category gets the suggestion. Flights: one fewer flight. Car: a transit day. Meals: one plant plate. Power: a quieter evening.</p>
        </section>
        <section className="panel">
          <h2>Leave credits alone</h2>
          <p>Nothing in this desk sells a credit or marks a week as paid. If the grams are high, the next step is a smaller quantity next week.</p>
        </section>
        <section className="panel">
          <h2>Staff limits</h2>
          <p>Staff can edit logs, factors, and the queue. Staff cannot edit role permissions or delete a person.</p>
        </section>
      </div>
    </>
  );
}
