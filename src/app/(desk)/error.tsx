"use client";

export default function DeskError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <h1>The ledger stalled</h1>
      <p>The sum did not finish drawing. Your logged rows are still stored.</p>
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
