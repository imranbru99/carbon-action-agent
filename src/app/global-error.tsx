"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f4efe4", color: "#1b241c", padding: "2rem" }}>
        <h1>Low Watt Week needs a moment</h1>
        <p>The page failed before the book could render. This is not a carbon total.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
