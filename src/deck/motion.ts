/**
 * Motion tokens for the deck (Web Animations API values, ms).
 * Rules: DESIGN_SYSTEM.md → Motion. The push, morph spring, walk-off and
 * collage drift are the ones from the first deck (slides 19–25) she liked.
 */

/** A no-bounce spring as a CSS linear() curve: settles at `visual` ms. */
function spring(visual: number): KeyframeAnimationOptions {
  const w = 6.6 / (visual / 1000);
  const total = visual * 1.15;
  const pts: string[] = [];
  const end = 1 - (1 + (w * total) / 1000) * Math.exp((-w * total) / 1000);
  for (let i = 0; i <= 40; i++) {
    const t = ((i / 40) * total) / 1000;
    const p = (1 - (1 + w * t) * Math.exp(-w * t)) / end;
    pts.push(p.toFixed(4));
  }
  return { duration: Math.round(total), easing: `linear(${pts.join(", ")})` };
}

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EXPO_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

export const MOTION = {
  /** Default page change: a crossfade. Whatever is identical on both slides stays put. */
  page: { duration: 300, easing: "cubic-bezier(0.4, 0, 0.2, 1)" } as KeyframeAnimationOptions,
  /** One thing leads: new content waits this long after the heading, so the eye lands on the heading first. */
  lead: 80,
  /** Process 22 → 23: the row opens on a quick ease-out; the new steps fade into the gap once it has opened. */
  split: { move: { duration: 500, easing: EASE_OUT } as KeyframeAnimationOptions, delay: 280, settle: 820 },
  /**
   * The intro (1 → 2 → 4 → 13). A headline sinks below its baseline (an ease-in: it leaves),
   * then the next rises from its own (`reveal`). `beat` (her 180 ms) spaces the timeline after
   * "I'm Aashika." and the drawings and photos one after another. The timeline scrolls away up.
   */
  intro: {
    sink: { duration: 240, easing: "cubic-bezier(0.4, 0, 1, 1)" } as KeyframeAnimationOptions,
    beat: 180,
    scroll: { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)" } as KeyframeAnimationOptions,
    dim: { duration: 400, easing: "ease" } as KeyframeAnimationOptions,
    /** slide 1 when the deck opens: a breath before the greeting rises */
    opening: 200,
  },
  /** A title rising from behind a mask: chapter dividers and the intro headlines (1 → 2 → 4 → 13). */
  reveal: { duration: 300, easing: "cubic-bezier(0, 0, 0.2, 1)" } as KeyframeAnimationOptions,
  /** Page push: both pages share one curve, so they stay joined. */
  push: { duration: 850, ease: "cubic-bezier(0.65, 0, 0.25, 1)" },
  /** Inside an arriving case-study page, lower layers trail a little and settle. */
  trail: { base: 40, step: 30 },
  /** Smart animate: what persists glides on a no-bounce spring. */
  morph: () => spring(800),
  /** Participants step out to the left as they fade (live deck, slide 20). */
  walk: { duration: 175, easing: "cubic-bezier(0.45, 0, 0.55, 1)" } as KeyframeAnimationOptions,
  fadeOut: { duration: 200, easing: EASE_OUT } as KeyframeAnimationOptions,
  fadeIn: { duration: 420, easing: EXPO_OUT, delay: 90 } as KeyframeAnimationOptions,
  /** Collage layers (41 → 43) drift in from the right, staggered. */
  enter: { duration: 800, easing: EXPO_OUT } as KeyframeAnimationOptions,
  enterDelay: 120,
  /** 41 → 42: the logos wait for the table to tilt into place (the morph spring settles at 800 ms) */
  collageWait: 800,
  stagger: 60,
  drift: { collage: 140 },
  /** 13 → 14: the page lands, a beat, then the two project cards rise. */
  lateCards: { duration: 900, easing: EXPO_OUT, pause: 200 },
  /** 14 → 7: the case study grows out of its card, starting at 0.9×. */
  expand: {
    scale: 0.9,
    grow: { duration: 700, easing: "cubic-bezier(0.32, 0.72, 0, 1)" } as KeyframeAnimationOptions,
    fade: { duration: 260, easing: EASE_OUT } as KeyframeAnimationOptions,
    shrink: { duration: 420, easing: EASE_OUT } as KeyframeAnimationOptions,
    shrinkFade: { duration: 300, easing: EASE_OUT, delay: 60 } as KeyframeAnimationOptions,
  },
};
