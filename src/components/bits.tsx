import Link from "next/link";
import type { ActivityTotal } from "@/lib/carbon";
import { activityLabel } from "@/lib/activities";
import { formatGrams } from "@/lib/format";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="wordmark">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect x="1" y="1" width="32" height="32" rx="10" fill="#163026" />
        <path d="M17 8c2 4 7 6 7 11a7 7 0 0 1-14 0c0-5 5-7 7-11z" fill="#e7f0e2" />
        <path d="M17 14v10" stroke="#163026" strokeWidth="1.4" />
      </svg>
      <span>
        Low Watt <em>Week</em>
      </span>
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="stack" style={{ gap: "0.35rem", marginBottom: "1rem" }}>
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function SavedNote({ flag, text }: { flag?: string; text: string }) {
  if (!flag) return null;
  return (
    <p className="note-ok" role="status">
      {text}
    </p>
  );
}

export function ErrorNote({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function Empty({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      <p className="muted">{body}</p>
      {href && action ? (
        <Link className="btn" href={href}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function GramBars({ totals, winner }: { totals: ActivityTotal[]; winner?: string }) {
  const max = Math.max(...totals.map((row) => row.grams), 1);
  return (
    <ul className="bars">
      {totals.map((row) => {
        const width = row.grams === 0 ? 0 : Math.max(4, Math.round((row.grams / max) * 100));
        return (
          <li key={row.activity}>
            <div className="bar-meta">
              <span>
                {activityLabel(row.activity)}
                {row.activity === winner ? " · largest" : ""}
              </span>
              <strong>{formatGrams(row.grams)}</strong>
            </div>
            <div className="track">
              <div className="fill" style={{ width: `${width}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CutCard({
  suggestion,
  detail,
  kicker,
}: {
  suggestion: string;
  detail: string;
  kicker: string;
}) {
  return (
    <section className="cut-card">
      <p className="kicker">{kicker}</p>
      <h2>{suggestion}</h2>
      <p>{detail}</p>
    </section>
  );
}
