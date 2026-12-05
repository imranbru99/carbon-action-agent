export const metadata = { title: "Handbook" };

export default function HandbookPage() {
  return (
    <div className="wrap sheet prose">
      <p className="kicker">Handbook</p>
      <h1>Monday opens the week.</h1>
      <p>
        The live ledger uses the server’s local calendar. Monday is the first day and Sunday is the last, including the
        Sunday still ahead. Days with no rows add nothing. They are not stored as zero activities.
      </p>
      <ol>
        <li>Sign in and add the trips, flights, meals, and kilowatt-hours you actually had.</li>
        <li>Read the live card. It names the largest category with the factors currently saved.</li>
        <li>When the yard runs CARBON_WEEK, that same cut is stored, if actionsEnabled is on.</li>
        <li>Next week, log again. The stored row for this Monday stays as it was until the job is run once more.</li>
      </ol>
      <p>
        Staff can correct a row, change a factor, and run the queue. They cannot delete your account or rewrite role
        permissions. An admin can.
      </p>
    </div>
  );
}
