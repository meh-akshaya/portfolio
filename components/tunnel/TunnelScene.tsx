"use client";

import { useEffect, useRef } from "react";

/* ---------------------------------------------------------------------------
   Tunable tunnel constants — adjust the look, speed, and finishing layers here
--------------------------------------------------------------------------- */

/** Exact 3-color palette cycling outward from the vanishing point. */
const RING_COLORS = ["#f6f5f2", "#0a0a0a", "#e8352a"] as const; // off-white, near-black, red

/** Number of concentric rings visible between the center and the farthest corner. */
const RING_COUNT = 34;

/** Perspective curve exponent (> 1 = thin near center, thicker toward edges). */
const RING_WIDTH_POWER = 2.35;

/** Speed progression in rings per second. */
const SPEED_START = 0.15;
const SPEED_PEAK = 2.9;
const SPEED_STEADY = 1.05;
const SPEED_RAMP_SEC = 2.0;
const SPEED_SETTLE_SEC = 1.4;

/** Seconds after mount before onComplete fires to reveal the landing text over the tunnel. */
const INTRO_REVEAL_SEC = 2.3;

/** Vanishing-point parallax (max fraction of viewport width/height, 0.06 = 6%). */
const MAX_PARALLAX_RATIO = 0.06;
/** Smoothing factor per 60Hz frame for cursor/tilt lerp. */
const PARALLAX_LERP = 0.055;
/** Mobile figure-8 drift speed (radians/sec base). */
const DRIFT_SPEED = 0.42;

/** Very slow rotation (seconds per full revolution) + faint organic wobble. */
const ROTATION_PERIOD_SEC = 90;
const WOBBLE_ELLIPSE_AMOUNT = 0.012;
const WOBBLE_CENTER_PX = 2.5;

/** Finishing layer strengths. */
const VIGNETTE_STRENGTH = 0.78; // 0 = off, 1 = heavy black corners
const GRAIN_OPACITY = 0.08;
const SCANLINE_OPACITY = 0.045;
const CHROMATIC_BASE_PX = 1.0;
const CHROMATIC_BOOST_PX = 2.2;
const GRAIN_TILE_SIZE = 128;
const GRAIN_FPS = 18;

/** Beat sync reaction when "I'm a human." appears. */
const BEAT_PAUSE_RATIO = 0.15; // drops to 15% of steady speed
const BEAT_DECEL_MS = 600;
const BEAT_CRUISE_RATIO = 0.36; // gentle post-beat continuation speed
const BEAT_PULSE_MS = 1900; // single slow red pulse ring duration

/** Guard against moire shimmer right at the vanishing point (in CSS pixels). */
const MIN_VISIBLE_RING_RADIUS_PX = 2.2;

/** Slow fade-out duration once the header ticker finishes one full loop. */
const FADE_OUT_MS = 3500;

/** Cap devicePixelRatio for consistent 60fps on high-DPI displays. */
const MAX_DPR = 2;

export interface TunnelSceneProps {
  /** Render a single static ring frame with no motion or grain animation. */
  reducedMotion?: boolean;
  /** Flips true when "I'm a human." appears to trigger the one-time beat sync. */
  isBeatActive?: boolean;
  /** Slowly fade the tunnel layers to solid near-black once the ticker finishes a loop. */
  isFadingOut?: boolean;
  /** Called once after the initial acceleration ramp so landing UI can fade in. */
  onComplete?: () => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Generates a small reusable monochrome noise canvas once on mount. */
function createGrainTile(): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = GRAIN_TILE_SIZE;
  tile.height = GRAIN_TILE_SIZE;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;

  const img = ctx.createImageData(GRAIN_TILE_SIZE, GRAIN_TILE_SIZE);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

export function TunnelScene({
  reducedMotion = false,
  isBeatActive = false,
  isFadingOut = false,
  onComplete,
}: TunnelSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const beatStartRef = useRef<number | null>(null);
  const beatTriggeredRef = useRef(false);
  const stopAfterFadeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Stop the animation loop once the slow fade-out finishes to free GPU/CPU
  useEffect(() => {
    if (!isFadingOut || reducedMotion) return;
    const timer = window.setTimeout(() => {
      stopAfterFadeRef.current?.();
    }, FADE_OUT_MS + 100);
    return () => window.clearTimeout(timer);
  }, [isFadingOut, reducedMotion]);

  // Trigger the single beat sync reaction when "I'm a human." appears
  useEffect(() => {
    if (isBeatActive && !beatTriggeredRef.current) {
      beatTriggeredRef.current = true;
      beatStartRef.current = performance.now();
    } else if (!isBeatActive) {
      beatTriggeredRef.current = false;
      beatStartRef.current = null;
    }
  }, [isBeatActive]);

  // Fire onComplete after the initial ramp-in so LandingIntro appears over the live tunnel
  useEffect(() => {
    if (!onCompleteRef.current) return;
    const delayMs = reducedMotion ? 450 : INTRO_REVEAL_SEC * 1000;
    const timer = window.setTimeout(() => {
      onCompleteRef.current?.();
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const grainEl = grainRef.current;
    const grainTile = reducedMotion ? null : createGrainTile();
    if (grainEl && grainTile) {
      grainEl.style.backgroundImage = `url(${grainTile.toDataURL()})`;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let maxRadius = 0;
    let vignetteGradient: CanvasGradient | null = null;

    const rebuildSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;

      // Distance to farthest corner plus parallax & wobble headroom
      const padX = width * MAX_PARALLAX_RATIO + 24;
      const padY = height * MAX_PARALLAX_RATIO + 24;
      maxRadius = Math.hypot(width * 0.5 + padX, height * 0.5 + padY);

      // Cache radial vignette gradient (rebuilt only on resize)
      const vigR = Math.hypot(width * 0.5, height * 0.5);
      vignetteGradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        vigR * 0.18,
        width * 0.5,
        height * 0.5,
        vigR * 1.05
      );
      vignetteGradient.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignetteGradient.addColorStop(0.62, `rgba(0, 0, 0, ${(VIGNETTE_STRENGTH * 0.35).toFixed(3)})`);
      vignetteGradient.addColorStop(1, `rgba(0, 0, 0, ${VIGNETTE_STRENGTH.toFixed(3)})`);
    };

    const drawRings = (
      cx: number,
      cy: number,
      frac: number,
      cycleOffset: number,
      rotRad: number,
      ellipseY: number,
      chromaOffset: number,
      pulseProgress: number | null
    ) => {
      // Base fill prevents any uncovered corner pixel
      const outerColor = RING_COLORS[(cycleOffset + RING_COUNT) % 3];
      ctx.fillStyle = outerColor;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotRad);
      ctx.scale(1, ellipseY);

      // Painter's algorithm: draw filled circles outermost -> innermost so adjacent
      // rings overlap cleanly with zero white hairlines or seam artifacts.
      const total = RING_COUNT;
      let coreDrawn = false;

      for (let i = total - 1; i >= 0; i--) {
        const s = (i + frac) / total;
        const r = maxRadius * Math.pow(Math.max(0, s), RING_WIDTH_POWER);
        const colorIdx = (((cycleOffset + i) % 3) + 3) % 3;

        if (r < MIN_VISIBLE_RING_RADIUS_PX) {
          if (!coreDrawn) {
            ctx.beginPath();
            ctx.arc(0, 0, MIN_VISIBLE_RING_RADIUS_PX, 0, Math.PI * 2);
            ctx.fillStyle = RING_COLORS[colorIdx];
            ctx.fill();
            coreDrawn = true;
          }
          continue;
        }

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = RING_COLORS[colorIdx];
        ctx.fill();
      }

      // Very light chromatic aberration fringes (red + cyan, 1–2px) boosted during speed ramp
      if (chromaOffset > 0.05) {
        const alpha = Math.min(0.16, 0.05 + chromaOffset * 0.04);
        ctx.lineWidth = Math.max(1.2, chromaOffset * 0.9);

        for (let i = total - 1; i >= 4; i -= 3) {
          const s = (i + frac) / total;
          const r = maxRadius * Math.pow(Math.max(0, s), RING_WIDTH_POWER);
          if (r < 18) continue;

          ctx.strokeStyle = `rgba(232, 53, 42, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(chromaOffset, 0, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(0, 224, 255, ${(alpha * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(-chromaOffset, 0, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Single slow red pulse expanding outward from the center on "I'm a human." beat sync
      if (pulseProgress !== null && pulseProgress >= 0 && pulseProgress <= 1) {
        const eased = easeOutCubic(pulseProgress);
        const pulseR = Math.max(4, maxRadius * 1.05 * eased);
        const pulseAlpha = Math.sin(pulseProgress * Math.PI) * 0.58;
        const bandWidth = Math.max(24, maxRadius * 0.16 * (0.4 + eased * 0.6));

        const pulseGrad = ctx.createRadialGradient(
          0,
          0,
          Math.max(0, pulseR - bandWidth),
          0,
          0,
          pulseR + bandWidth * 0.5
        );
        pulseGrad.addColorStop(0, "rgba(232, 53, 42, 0)");
        pulseGrad.addColorStop(0.55, `rgba(232, 53, 42, ${pulseAlpha.toFixed(3)})`);
        pulseGrad.addColorStop(1, "rgba(232, 53, 42, 0)");

        ctx.fillStyle = pulseGrad;
        ctx.beginPath();
        ctx.arc(0, 0, pulseR + bandWidth * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Subtle dark radial vignette toward the corners
      if (vignetteGradient) {
        ctx.fillStyle = vignetteGradient;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawGrain = () => {
      if (!grainEl) return;
      const ox = (Math.random() * GRAIN_TILE_SIZE) | 0;
      const oy = (Math.random() * GRAIN_TILE_SIZE) | 0;
      grainEl.style.transform = `translate3d(-${ox}px, -${oy}px, 0)`;
    };

    rebuildSize();
    window.addEventListener("resize", rebuildSize);

    // Reduced motion: render a single crisp static frame and skip all loops/listeners
    if (reducedMotion) {
      drawRings(width * 0.5, height * 0.5, 0.35, 0, 0, 1, 0, null);
      return () => {
        window.removeEventListener("resize", rebuildSize);
      };
    }

    // Parallax input tracking (pointer on desktop, figure-8 drift on mobile, optional permission-free tilt)
    let hasPointer = false;
    let hasTilt = false;
    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let currentOffsetX = 0;
    let currentOffsetY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hasPointer = true;
      const nx = (e.clientX / Math.max(1, width)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, height)) * 2 - 1;
      targetOffsetX = nx * width * MAX_PARALLAX_RATIO;
      targetOffsetY = ny * height * MAX_PARALLAX_RATIO;
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (hasPointer) return;
      if (e.gamma === null || e.beta === null) return;
      hasTilt = true;
      const nx = Math.max(-1, Math.min(1, e.gamma / 28));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
      targetOffsetX = nx * width * MAX_PARALLAX_RATIO;
      targetOffsetY = ny * height * MAX_PARALLAX_RATIO;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Only attach orientation listener when no permission prompt is required (Android/non-iOS)
    const canUseTiltWithoutPrompt =
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: unknown })
        .requestPermission !== "function";
    if (canUseTiltWithoutPrompt) {
      window.addEventListener("deviceorientation", onDeviceOrientation, { passive: true });
    }

    // Animation loop state
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsedSec = 0;
    let ringPhase = 0; // continuous ring count advancing outward
    let lastGrainTime = 0;
    let isHidden = document.hidden;
    let isStopped = false;

    stopAfterFadeRef.current = () => {
      isStopped = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const getSpeedAt = (tSec: number, nowMs: number): { speed: number; rampFactor: number } => {
      let baseSpeed: number;
      let rampFactor = 0;

      if (tSec < SPEED_RAMP_SEC) {
        const u = easeInOutCubic(tSec / SPEED_RAMP_SEC);
        baseSpeed = SPEED_START + (SPEED_PEAK - SPEED_START) * u;
        rampFactor = Math.sin(u * Math.PI); // peaks during the middle of acceleration
      } else if (tSec < SPEED_RAMP_SEC + SPEED_SETTLE_SEC) {
        const u = easeOutCubic((tSec - SPEED_RAMP_SEC) / SPEED_SETTLE_SEC);
        baseSpeed = SPEED_PEAK + (SPEED_STEADY - SPEED_PEAK) * u;
        rampFactor = (1 - u) * 0.4;
      } else {
        baseSpeed = SPEED_STEADY;
      }

      // Beat sync when "I'm a human." appears: ease down to 15% over 600ms, then cruise slowly
      const beatStart = beatStartRef.current;
      if (beatStart !== null) {
        const beatMs = nowMs - beatStart;
        if (beatMs < BEAT_DECEL_MS) {
          const u = easeOutCubic(Math.max(0, beatMs / BEAT_DECEL_MS));
          const mult = 1 + (BEAT_PAUSE_RATIO - 1) * u;
          return { speed: baseSpeed * mult, rampFactor: rampFactor * (1 - u * 0.7) };
        }
        if (beatMs < BEAT_DECEL_MS + 900) {
          return { speed: baseSpeed * BEAT_PAUSE_RATIO, rampFactor: 0 };
        }
        const recover = Math.min(1, (beatMs - BEAT_DECEL_MS - 900) / 1400);
        const mult = BEAT_PAUSE_RATIO + (BEAT_CRUISE_RATIO - BEAT_PAUSE_RATIO) * easeInOutCubic(recover);
        return { speed: baseSpeed * mult, rampFactor: 0 };
      }

      return { speed: baseSpeed, rampFactor };
    };

    const tick = (now: number) => {
      rafId = null;
      if (isHidden || isStopped) return;

      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSec += dt;

      const { speed, rampFactor } = getSpeedAt(elapsedSec, now);
      ringPhase += speed * dt;

      const whole = Math.floor(ringPhase);
      const frac = ringPhase - whole;
      // Decrement cycle offset as rings step outward so colors flow forward seamlessly
      const cycleOffset = ((-whole % 3) + 3) % 3;

      // Mobile figure-8 drift when no pointer/tilt input has taken over
      if (!hasPointer && !hasTilt) {
        targetOffsetX =
          Math.sin(elapsedSec * DRIFT_SPEED) * width * MAX_PARALLAX_RATIO * 0.65;
        targetOffsetY =
          Math.sin(elapsedSec * DRIFT_SPEED * 2) * height * MAX_PARALLAX_RATIO * 0.4;
      }

      // Frame-rate independent lerp
      const alpha = 1 - Math.pow(1 - PARALLAX_LERP, dt * 60);
      currentOffsetX += (targetOffsetX - currentOffsetX) * alpha;
      currentOffsetY += (targetOffsetY - currentOffsetY) * alpha;

      // Slow rotation (1 rev / 90s) with faint organic wobble & micro-sway
      const rotRad = (elapsedSec * Math.PI * 2) / ROTATION_PERIOD_SEC;
      const wobbleX = Math.sin(elapsedSec * 0.7) * WOBBLE_CENTER_PX;
      const wobbleY = Math.cos(elapsedSec * 0.53) * WOBBLE_CENTER_PX;
      const ellipseY =
        1 - WOBBLE_ELLIPSE_AMOUNT * (0.5 + 0.5 * Math.sin(elapsedSec * 0.41));

      const chromaOffset =
        CHROMATIC_BASE_PX + (CHROMATIC_BOOST_PX - CHROMATIC_BASE_PX) * rampFactor;

      let pulseProgress: number | null = null;
      if (beatStartRef.current !== null) {
        const beatElapsed = now - beatStartRef.current;
        if (beatElapsed >= 0 && beatElapsed <= BEAT_PULSE_MS) {
          pulseProgress = beatElapsed / BEAT_PULSE_MS;
        }
      }

      drawRings(
        width * 0.5 + currentOffsetX + wobbleX,
        height * 0.5 + currentOffsetY + wobbleY,
        frac,
        cycleOffset,
        rotRad,
        ellipseY,
        chromaOffset,
        pulseProgress
      );

      // Update grain texture at ~18fps to save CPU/GPU while feeling organic
      if (now - lastGrainTime >= 1000 / GRAIN_FPS) {
        lastGrainTime = now;
        drawGrain();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        lastTime = performance.now();
        if (rafId === null && !isStopped) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    drawGrain();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      stopAfterFadeRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", rebuildSize);
      window.removeEventListener("pointermove", onPointerMove);
      if (canUseTiltWithoutPrompt) {
        window.removeEventListener("deviceorientation", onDeviceOrientation);
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reducedMotion]);

  const fadeStyle: React.CSSProperties = {
    opacity: isFadingOut ? 0 : 1,
    transition: reducedMotion ? "none" : `opacity ${FADE_OUT_MS}ms ease-out`,
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0a0a0a]"
      aria-hidden="true"
    >
      <div className="absolute inset-0" style={fadeStyle}>
        <canvas ref={canvasRef} className="block h-full w-full" />

        {!reducedMotion && (
          <div
            ref={grainRef}
            className="pointer-events-none absolute mix-blend-overlay will-change-transform"
            style={{
              inset: `-${GRAIN_TILE_SIZE}px`,
              opacity: GRAIN_OPACITY,
              backgroundRepeat: "repeat",
            }}
          />
        )}

        {/* Faint terminal scanlines tying the tunnel back to the warning screen */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: SCANLINE_OPACITY,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.85) 0px, rgba(0, 0, 0, 0.85) 1px, transparent 1px, transparent 3px)",
          }}
        />
      </div>
    </div>
  );
}
