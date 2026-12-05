export const metadata = { title: "Features" };

const features = [
  ["Four activities", "Car kilometres, flights, meat meals, and kilowatt-hours. Each row has a date and an optional note."],
  ["Factors in settings", "Grams per unit are integers the yard can change. The live ledger uses the current factors."],
  ["One cut", "CARBON_WEEK stores the largest category and a short suggestion when actionsEnabled is on."],
  ["Roles", "Admin, staff, and household. Staff cannot edit roles or delete accounts."],
  ["CSV", "Download your rows, or every household if your role includes that export."],
  ["Notices", "A stored cut can leave an in-app note. Nothing is emailed from this install."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap sheet">
      <p className="kicker">Features</p>
      <h1>What sits in the book</h1>
      <p className="lede">The desk is for logging. The yard is for factors, people, and the job queue.</p>
      <div className="card-grid">
        {features.map(([title, body]) => (
          <article key={title} className="card">
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
