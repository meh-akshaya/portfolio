"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import styles from "./Warning.module.css";

const TITLE_TEXT = "Takeover!";
const BODY_TEXT =
  "A wave of AI has started taking over planet Earth. To save it, the world's superpowers are deploying cybersecurity engineers to stop AI from taking over.";
const PS_TEXT = "P.S : AI helped me make this website.";
const BEGIN_TEXT = "Click here to begin";

const INITIAL_TYPE_DELAY_MS = 320;
const TYPE_MIN_MS = 30;
const TYPE_MAX_MS = 60;
const PS_DELAY_MS = 380;
const BEGIN_DELAY_MS = 750;
const FADE_OUT_MS = 900;

export interface WarningProps {
  /** Skip typing, glitch, and blink animations when true. */
  reducedMotion?: boolean;
  /** Called after the fade-out finishes (or immediately on skip). */
  onComplete: () => void;
}

/**
 * Classic three-lobe biohazard symbol constructed with exact circular geometry
 * inside an SVG mask so it renders identically across every platform/browser.
 */
function BiohazardIcon() {
  const rawId = useId();
  const maskId = `biohazard-mask-${rawId.replace(/:/g, "")}`;

  return (
    <svg
      className={styles.biohazard}
      viewBox="-110 -106 220 202"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id={maskId}>
          <rect x="-120" y="-120" width="240" height="240" fill="black" />
          {/* Outer three lobes */}
          <circle cx="0" cy="-44" r="60" fill="white" />
          <circle cx="0" cy="-44" r="60" fill="white" transform="rotate(120)" />
          <circle cx="0" cy="-44" r="60" fill="white" transform="rotate(240)" />
          {/* Connecting ring bridging the three lobes */}
          <circle cx="0" cy="0" r="42" fill="none" stroke="white" strokeWidth="11" />
          {/* Inner crescent cutouts */}
          <circle cx="0" cy="-64" r="42" fill="black" />
          <circle cx="0" cy="-64" r="42" fill="black" transform="rotate(120)" />
          <circle cx="0" cy="-64" r="42" fill="black" transform="rotate(240)" />
          {/* Central hole and three radial slits */}
          <circle cx="0" cy="0" r="14" fill="black" />
          <rect x="-2.5" y="-28" width="5" height="28" fill="black" />
          <rect x="-2.5" y="-28" width="5" height="28" fill="black" transform="rotate(120)" />
          <rect x="-2.5" y="-28" width="5" height="28" fill="black" transform="rotate(240)" />
        </mask>
      </defs>
      <rect
        x="-120"
        y="-120"
        width="240"
        height="240"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

export function Warning({ reducedMotion = false, onComplete }: WarningProps) {
  const titleId = useId();
  const beginButtonRef = useRef<HTMLButtonElement | null>(null);
  const completedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const [typedLength, setTypedLength] = useState(reducedMotion ? BODY_TEXT.length : 0);
  const [showPs, setShowPs] = useState(reducedMotion);
  const [showBegin, setShowBegin] = useState(reducedMotion);
  const [exiting, setExiting] = useState(false);

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  const handleBegin = useCallback(() => {
    if (!showBegin || exiting || completedRef.current) return;
    setExiting(true);

    const fadeDuration = reducedMotion ? 20 : FADE_OUT_MS;
    exitTimerRef.current = window.setTimeout(finishOnce, fadeDuration);
  }, [exiting, finishOnce, reducedMotion, showBegin]);

  const handleSkip = useCallback(() => {
    if (completedRef.current) return;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    finishOnce();
  }, [finishOnce]);

  // Clear pending fade-out timer on unmount
  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  // Type out the body text with 30-60ms random jitter per character, then reveal P.S. and Begin
  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    let timerId: number | null = null;
    let index = 0;

    const scheduleNext = (delay: number, fn: () => void) => {
      timerId = window.setTimeout(() => {
        if (!cancelled) fn();
      }, delay);
    };

    const typeStep = () => {
      index += 1;
      setTypedLength(index);

      if (index < BODY_TEXT.length) {
        const jitter = TYPE_MIN_MS + Math.random() * (TYPE_MAX_MS - TYPE_MIN_MS);
        scheduleNext(jitter, typeStep);
      } else {
        scheduleNext(PS_DELAY_MS, () => {
          setShowPs(true);
          scheduleNext(BEGIN_DELAY_MS, () => {
            setShowBegin(true);
          });
        });
      }
    };

    scheduleNext(INITIAL_TYPE_DELAY_MS, typeStep);

    return () => {
      cancelled = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [reducedMotion]);

  // Auto-focus the begin button as soon as it becomes interactive
  useEffect(() => {
    if (!showBegin || exiting) return;
    beginButtonRef.current?.focus({ preventScroll: true });
  }, [exiting, showBegin]);

  // Allow Enter/Space anywhere once begin is ready (except when focused on skip button)
  useEffect(() => {
    if (!showBegin || exiting) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const active = document.activeElement;
      if (active instanceof HTMLButtonElement && active !== beginButtonRef.current) {
        return;
      }
      event.preventDefault();
      handleBegin();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exiting, handleBegin, showBegin]);

  const typedText = BODY_TEXT.slice(0, typedLength);

  return (
    <div
      className={`${styles.overlay} ${exiting ? styles.overlayExiting : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className={styles.skipButton}
        onClick={handleSkip}
        aria-label="Skip warning screen"
      >
        skip
      </button>

      <div className={styles.content}>
        <h1
          id={titleId}
          data-text={TITLE_TEXT}
          className={`${styles.title} ${reducedMotion ? styles.titleStatic : ""}`}
        >
          {TITLE_TEXT}
        </h1>

        <BiohazardIcon />

        <div className={styles.bodyContainer}>
          <span className={styles.srOnly}>{BODY_TEXT}</span>
          <span className={styles.bodyGhost} aria-hidden="true">
            {BODY_TEXT}
          </span>
          <p className={styles.bodyTyped} aria-hidden="true">
            {typedText}
            <span
              className={`${styles.cursor} ${reducedMotion ? styles.cursorStatic : ""}`}
            />
          </p>
        </div>

        <p
          className={`${styles.psLine} ${showPs ? styles.psVisible : ""}`}
          aria-hidden={!showPs}
        >
          {PS_TEXT}
        </p>

        <button
          ref={beginButtonRef}
          type="button"
          className={`${styles.beginButton} ${showBegin ? styles.beginVisible : ""} ${
            reducedMotion && showBegin ? styles.beginStatic : ""
          }`}
          onClick={handleBegin}
          disabled={!showBegin || exiting}
          tabIndex={showBegin ? 0 : -1}
          aria-hidden={!showBegin}
        >
          {BEGIN_TEXT}
        </button>
      </div>
    </div>
  );
}

export interface ShowWarningOptions {
  /** Override prefers-reduced-motion detection if already known. */
  reducedMotion?: boolean;
  /** Optional AbortSignal to tear down the overlay without resolving early. */
  signal?: AbortSignal;
}

/**
 * Displays the full-screen terminal warning overlay, blocks page scrolling
 * while visible, and resolves once the user activates "Click here to begin"
 * and the ~0.9s fade-out completes (or immediately when clicking "skip").
 */
export function showWarning(options: ShowWarningOptions = {}): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.resolve();
  }

  const { signal } = options;
  if (signal?.aborted) {
    return Promise.resolve();
  }

  const reducedMotion =
    options.reducedMotion ??
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const container = document.createElement("div");
  container.setAttribute("data-warning-overlay-root", "");
  document.body.appendChild(container);

  const prevBodyOverflow = document.body.style.overflow;
  const prevHtmlOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";

  const root = createRoot(container);
  let cleanedUp = false;

  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    signal?.removeEventListener("abort", handleAbort);
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    // Defer unmount to a microtask so React never warns if triggered from inside an event handler
    queueMicrotask(() => {
      root.unmount();
      container.remove();
    });
  };

  let handleAbort = () => {};

  return new Promise<void>((resolve) => {
    const finish = () => {
      cleanup();
      resolve();
    };

    handleAbort = () => {
      cleanup();
      resolve();
    };

    signal?.addEventListener("abort", handleAbort, { once: true });

    root.render(<Warning reducedMotion={reducedMotion} onComplete={finish} />);
  });
}
