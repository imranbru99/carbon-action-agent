export const metadata = { title: "Questions" };

const questions = [
  ["What is a gram here?", "CO2e from quantity times the factor, rounded to an integer on each row, then added."],
  ["Do you sell offsets?", "No. The action list is a cut in a category you logged. There is no credit checkout."],
  ["Can staff delete my account?", "No. Staff cannot delete accounts or edit role permissions."],
  ["What if I log nothing?", "The week does not invent a cut, and CARBON_WEEK writes no WeekAction."],
  ["Why is a flight one unit?", "The household factor is grams per flight, so you count flights. The yard can change that integer."],
  ["Are the defaults a legal inventory?", "No. They are starting integers. Replace them in settings if you use different ones."],
  ["What does the job do?", "CARBON_WEEK stores the largest category and the sentence when actionsEnabled is true."],
  ["What if the flag is off?", "The job finishes without writing a WeekAction. The ledger still shows the live sum."],
];

export default function FaqPage() {
  return (
    <div className="wrap sheet">
      <p className="kicker">Questions</p>
      <h1>Short answers</h1>
      <div className="stack">
        {questions.map(([title, body]) => (
          <article key={title} className="panel">
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
