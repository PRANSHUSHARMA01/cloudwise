import { Fragment } from "react";

type WordRevealProps = {
  /** Plain text — split into words for the staggered colour/opacity reveal. */
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  id?: string;
  className?: string;
  /** Final colour of the words after the orange→final swap. Defaults to #ffffff. */
  to?: string;
};

/**
 * Splits a line of copy into per-word spans. Words are visible by default;
 * `HomeMotion` adds the staggered orange→final colour + opacity reveal when
 * motion is allowed. Never put `[data-reveal]` on the same element.
 */
export function WordReveal({ text, as: Tag = "h2", id, className, to }: WordRevealProps) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag id={id} className={className} data-words data-words-to={to}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 ? " " : null}
          <span className="wr">
            <span className="wr-i">{word}</span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
