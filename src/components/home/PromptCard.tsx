"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "@/components/Icons";

export function PromptCard() {
  const [origin, setOrigin] = useState("http://localhost:3000");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const lines = [
    "size my workload with cloudwise",
    "by opening the advisor at:",
    `${origin}/advisor`,
    "and reading the rules at:",
    `${origin}/how-we-decide`,
    "for the full rate card.",
  ];
  const plain = lines.join("\n");

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(plain);
      else {
        const ta = document.createElement("textarea");
        ta.value = plain;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="prompt-stack">
      <div className="prompt-layer prompt-l2" aria-hidden="true" />
      <div className="prompt-layer prompt-l1" aria-hidden="true" />
      <div className="prompt-card">
        <div className="prompt-head">
          <span className="prompt-title mono">prompt</span>
          <button type="button" className="prompt-copy" onClick={copy} aria-label="Copy prompt">
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        <div className="prompt-body mono">
          <p>size my workload with cloudwise</p>
          <p>by opening the advisor at:</p>
          <p className="prompt-url">{origin}/advisor</p>
          <p>and reading the rules at:</p>
          <p className="prompt-url">{origin}/how-we-decide</p>
          <p>for the full rate card.</p>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Prompt copied to clipboard" : ""}
        </span>
      </div>
    </div>
  );
}
