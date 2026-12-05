import Link from "next/link";

export default function DeskNotFound() {
  return (
    <div>
      <h1>That row is not in your book</h1>
      <Link className="btn" href="/ledger">
        Ledger
      </Link>
    </div>
  );
}
