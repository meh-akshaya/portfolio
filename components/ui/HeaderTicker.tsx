"use client";

import styles from "./HeaderTicker.module.css";

/** Single source of truth for one full ticker loop duration (ms). */
export const TICKER_LOOP_MS = 52_000;

/**
 * Editable header ticker items, displayed continuously right-to-left
 * separated by "||".
 */
export const TICKER_ITEMS = [
  "Hey, welcome to my portfolio.",
  "I started as a full stack developer.",
  "I'm a cybersec graduate.",
  "I'm working with security.",
  "I build systems, then attack them.",
  "I built BreakCase. It runs untrusted code in a sandbox.",
  "I built Persona. Anonymous, but it never leaks who you are.",
  "I built a RAG assistant that resists prompt injection.",
  "I'm SC-200 certified. I hunt threats with KQL.",
  "I've competed in 25+ coding contests.",
] as const;

interface HeaderTickerProps {
  className?: string;
  hideBottomBorder?: boolean;
}

function TickerGroup({
  className,
  ariaHidden,
}: {
  className?: string;
  ariaHidden?: boolean;
}) {
  return (
    <div
      className={className ? `${styles.group} ${className}` : styles.group}
      aria-hidden={ariaHidden}
    >
      {TICKER_ITEMS.map((item, idx) => (
        <span key={`${idx}-${item}`} className={styles.item}>
          <span>{item}</span>
          <span className={styles.separator} aria-hidden="true">
            ||
          </span>
        </span>
      ))}
    </div>
  );
}

export function HeaderTicker({ className, hideBottomBorder }: HeaderTickerProps) {
  const classes = [
    styles.viewport,
    hideBottomBorder ? styles.noBottomBorder : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} role="region" aria-label="Portfolio highlights">
      <div
        className={styles.track}
        style={{ animationDuration: `${TICKER_LOOP_MS}ms` }}
      >
        <TickerGroup />
        <TickerGroup className={styles.duplicate} ariaHidden />
      </div>
    </div>
  );
}
