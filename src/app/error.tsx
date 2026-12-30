"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap">
      <div className="state-page">
        <div>
          <span className="code">Something went wrong</span>
          <h1>That estimate did not load.</h1>
          <p>A temporary problem stopped this page from rendering. Nothing was saved or charged. Try again, or reload the advisor.</p>
          <div className="state-actions">
            <button type="button" className="btn primary" onClick={() => reset()}>
              Try again
            </button>
            <a href="/advisor" className="btn">
              Open the advisor
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
