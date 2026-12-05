"use client";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap sheet">
      <h1>The public page stalled</h1>
      <p>Try the page again. The household log is unchanged.</p>
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
