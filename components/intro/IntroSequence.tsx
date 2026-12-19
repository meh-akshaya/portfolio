"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { NameIntro } from "./NameIntro";
import { showWarning } from "./Warning";
import { LandingIntro } from "./LandingIntro";
import { TunnelScene } from "../tunnel/TunnelScene";
import { INTRO_CONFIG, REVEAL_CONFIG, REDUCED_MOTION_CONFIG, EASING } from "@/lib/animation-config";

type Phase = "idle" | "name" | "warning" | "tunnel" | "landing" | "revealing" | "done";

/** Resolves after the name intro duration, or early if aborted. */
function waitForNameIntro(durationMs: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, durationMs);
    const onAbort = () => {
      window.clearTimeout(timer);
      resolve();
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

const SESSION_KEY = "akshaya-intro-seen";

interface IntroSequenceProps {
  children:
  | React.ReactNode
  | ((props: { onReplayIntro: () => void }) => React.ReactNode);
}

export function IntroSequence({ children }: IntroSequenceProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [bgFaded, setBgFaded] = useState(false);
  const skipNameRef = useRef<(() => void) | null>(null);
  const router = useRouter();

  const handleReplayIntro = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    sessionStorage.removeItem(SESSION_KEY);
    setSkipped(false);
    setBgFaded(false);
    setPhase("name");
  };

  const handleEnterPortfolio = (targetRoute?: string) => {
    sessionStorage.setItem(SESSION_KEY, "1");
    setSkipped(true);
    setPhase("revealing");
    if (targetRoute && targetRoute !== "/") {
      router.push(targetRoute);
    }
  };

  const renderedChildren =
    typeof children === "function"
      ? children({ onReplayIntro: handleReplayIntro })
      : children;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setReducedMotion(prefersReduced);

    // Check if intro seen in session, default to "name" so intro + landing page run
    const seen = sessionStorage.getItem(SESSION_KEY) === "1";
    setPhase(seen ? "done" : "name");
  }, []);

  // Async intro flow: await nameIntro -> await showWarning() -> start illusion
  // Kept active across both "name" and "warning" so transitioning name -> warning
  // does not trigger cleanup and abort showWarning().
  const isNameOrWarning = phase === "name" || phase === "warning";
  useEffect(() => {
    if (!isNameOrWarning) return;

    const sequenceController = new AbortController();
    const nameController = new AbortController();
    skipNameRef.current = () => nameController.abort();

    const run = async () => {
      const duration = reducedMotion
        ? REDUCED_MOTION_CONFIG.totalDuration
        : INTRO_CONFIG.totalDuration;

      await waitForNameIntro(duration * 1000, nameController.signal);
      if (sequenceController.signal.aborted) return;

      setPhase("warning");
      await showWarning({
        reducedMotion,
        signal: sequenceController.signal,
      });
      if (sequenceController.signal.aborted) return;

      setBgFaded(false);
      setPhase("tunnel");
    };

    void run();

    return () => {
      skipNameRef.current = null;
      nameController.abort();
      sequenceController.abort();
    };
    // Only kick off when entering the name/warning sequence — omit reducedMotion mid-flight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNameOrWarning]);

  // Fade the tunnel background out slowly ~4.5s after entering the landing screen
  useEffect(() => {
    if (phase !== "landing") return;
    const t = window.setTimeout(() => setBgFaded(true), 4500);
    return () => window.clearTimeout(t);
  }, [phase]);

  // REVEALING -> DONE
  useEffect(() => {
    if (phase !== "revealing") return;
    const duration = skipped ? 0.25 : REVEAL_CONFIG.crossfadeDuration;
    const t = setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, "1");
      setPhase("done");
    }, duration * 1000);
    return () => clearTimeout(t);
  }, [phase, skipped]);

  // Keypress skip during name intro advances to the warning screen
  useEffect(() => {
    if (phase !== "name") return;
    const skip = () => {
      skipNameRef.current?.();
    };
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
    };
  }, [phase]);

  const overlayVisible = phase !== "idle" && phase !== "done";
  const contentInteractive = phase === "revealing" || phase === "done";
  const crossfadeDuration = skipped ? 0.25 : REVEAL_CONFIG.crossfadeDuration;

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: REVEAL_CONFIG.contentRiseDistance }}
        animate={
          phase === "revealing" || phase === "done"
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: REVEAL_CONFIG.contentRiseDistance }
        }
        transition={{
          duration: REVEAL_CONFIG.contentRiseDuration,
          delay: phase === "revealing" ? crossfadeDuration * 0.3 : 0,
          ease: EASING.settle,
        }}
        style={{ pointerEvents: contentInteractive ? "auto" : "none" }}
        aria-hidden={!contentInteractive}
        inert={!contentInteractive ? true : undefined}
      >
        {renderedChildren}
      </motion.div>

      {overlayVisible && (
        <motion.div
          className="fixed inset-0 z-50"
          style={{ pointerEvents: phase === "revealing" ? "none" : "auto" }}
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "revealing" ? 0 : 1 }}
          transition={{ duration: crossfadeDuration, ease: EASING.settle }}
        >
          {phase === "name" && <NameIntro reducedMotion={reducedMotion} />}

          {phase === "warning" && (
            <div className="absolute inset-0 bg-[#000000]" aria-hidden="true" />
          )}

          {(phase === "tunnel" || phase === "landing" || phase === "revealing") && (
            <TunnelScene
              reducedMotion={reducedMotion}
              isBeatActive={phase === "landing" || phase === "revealing"}
              isFadingOut={bgFaded}
              onComplete={
                phase === "tunnel" ? () => setPhase("landing") : undefined
              }
            />
          )}

          {phase === "landing" && (
            <LandingIntro
              onEnter={handleEnterPortfolio}
              onReplayIntro={handleReplayIntro}
            />
          )}
        </motion.div>
      )}
    </div>
  );
}
