import Link from "next/link";

export const metadata = { title: "Not allowed", robots: { index: false, follow: false } };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap sheet">
      <p className="kicker">Yard</p>
      <h1>That action is closed</h1>
      <p className="lede">
        Your role does not include this step. Staff can run the week book and the yard desk. Staff cannot edit role
        permissions or delete accounts.
      </p>
      <p className="actions">
        <Link className="btn" href="/ledger">
          Return to the ledger
        </Link>
        <Link className="btn btn-ghost" href="/">
          Front page
        </Link>
      </p>
    </main>
  );
}
