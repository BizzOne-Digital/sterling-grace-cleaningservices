"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", background: "#FAF8F2", color: "#17241D", textAlign: "center", padding: 24 }}>
        <div>
          <h1 style={{ color: "#073D26" }}>Something went wrong</h1>
          <p>Please refresh the page or call (501) 467-1479.</p>
          <button onClick={reset} style={{ background: "#073D26", color: "#fff", border: 0, borderRadius: 14, padding: "12px 24px", fontWeight: 700, cursor: "pointer" }}>Try Again</button>
        </div>
      </body>
    </html>
  );
}
