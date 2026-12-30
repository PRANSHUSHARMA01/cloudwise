"use client";

/** Opens the print dialog; choose "Save as PDF". The print stylesheet shows every section on a white page. */
export function PrintButton() {
  return (
    <button type="button" className="btn" onClick={() => window.print()}>
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
      </svg>
      Export PDF
    </button>
  );
}
