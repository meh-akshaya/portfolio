/**
 * Procedural radial checkerboard geometry.
 *
 * Rather than masking the supplied reference photo (which has a person
 * standing in front of it), the illusion is rebuilt as vector annular
 * sectors. This keeps the vanishing point mathematically exact, scales
 * to any size without pixelation, and lets us cleanly split the board
 * into depth bands (outer/middle/inner/center) for the parallax layers.
 *
 * Coordinate system: a fixed 1000x1000 viewBox, center at (500, 500),
 * outer radius 500 (fills the viewBox exactly).
 */

export const CHECKERBOARD_VIEWBOX_SIZE = 1000;
export const CHECKERBOARD_CENTER = CHECKERBOARD_VIEWBOX_SIZE / 2;
export const CHECKERBOARD_OUTER_RADIUS = CHECKERBOARD_CENTER;

/** Total concentric rings across the whole illusion (before splitting into bands). */
export const CHECKERBOARD_RING_COUNT = 48;
/** Angular segments per ring. Higher = finer checker tiles. */
export const CHECKERBOARD_SEGMENTS = 32;

export interface Sector {
  d: string;
  fill: "black" | "white" | "red";
}

/**
 * Generates solid concentric ring paths for ring indices in [ringStart, ringEnd) —
 * a "band" of the full tunnel — cycling white -> black -> red ring by ring.
 * Ring index 0 is innermost (closest to center), higher indices are outer.
 */
const RING_COLORS: readonly Sector["fill"][] = ["white", "black", "red"];

/** Builds a full 360° concentric annulus (or solid disc for ring 0). */
function concentricRingPath(cx: number, cy: number, innerR: number, outerR: number): string {
  const outer = [
    `M ${cx} ${cy - outerR}`,
    `A ${outerR} ${outerR} 0 1 0 ${cx} ${cy + outerR}`,
    `A ${outerR} ${outerR} 0 1 0 ${cx} ${cy - outerR}`,
    "Z",
  ].join(" ");

  if (innerR <= 0.001) {
    return outer;
  }

  // Opposite sweep direction cuts the inner circle cleanly with zero seam.
  const inner = [
    `M ${cx} ${cy - innerR}`,
    `A ${innerR} ${innerR} 0 1 1 ${cx} ${cy + innerR}`,
    `A ${innerR} ${innerR} 0 1 1 ${cx} ${cy - innerR}`,
    "Z",
  ].join(" ");

  return `${outer} ${inner}`;
}

export function generateCheckerboardBand(
  ringStart: number,
  ringEnd: number,
  ringCount: number = CHECKERBOARD_RING_COUNT,
  // Kept for signature compatibility with existing callers
  segments: number = CHECKERBOARD_SEGMENTS
): Sector[] {
  void segments;
  const sectors: Sector[] = [];
  const ringThickness = CHECKERBOARD_OUTER_RADIUS / ringCount;

  for (let ring = ringStart; ring < ringEnd; ring++) {
    const innerR = ring * ringThickness;
    const outerR = (ring + 1) * ringThickness;

    sectors.push({
      d: concentricRingPath(CHECKERBOARD_CENTER, CHECKERBOARD_CENTER, innerR, outerR),
      fill: RING_COLORS[ring % RING_COLORS.length],
    });
  }

  return sectors;
}
