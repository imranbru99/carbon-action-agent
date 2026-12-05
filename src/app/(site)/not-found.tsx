import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="wrap sheet">
      <p className="kicker">Missing</p>
      <h1>No page at that address</h1>
      <p>Check the spelling, or start again from the front of the book.</p>
      <Link className="btn" href="/">
        Front page
      </Link>
    </div>
  );
}
