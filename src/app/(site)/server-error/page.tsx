import Link from "next/link";

export const metadata = { title: "Page problem" };

export default function ServerErrorPage() {
  return (
    <div className="wrap sheet">
      <p className="kicker">Problem</p>
      <h1>If a page fails, the log stays put.</h1>
      <p className="lede">
        This is a quiet explanation, not an error thrown by the server. When a view does fail, use try again on that
        screen. Entries already saved are not rolled back by a drawing error.
      </p>
      <Link className="btn" href="/">
        Front page
      </Link>
    </div>
  );
}
