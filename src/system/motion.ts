import type { Transition, Variants } from "motion/react";

/**
 * Motion tokens. One mutable object so the ?tune panel can retune the live
 * deck; variants read it at the moment an animation starts.
 * Rules: DESIGN_SYSTEM.md → Motion.
 */
export type Ease = [number, number, number, number];

export const DEFAULT_MOTION = {
  /* Intro chapter: everything travels UP (vertical axis). */
  enterY: { duration: 0.72, ease: [0.16, 1, 0.3, 1] as Ease },
  // Leaves promptly and accelerates out of its mask, so a line swapped in the
  // same place never collides with the one leaving.
  exitY: { duration: 0.38, ease: [0.4, 0, 1, 1] as Ease },
  distanceY: 72, // blocks; masked lines travel their own height

  /* Case-study chapter: everything drifts LEFT (horizontal axis). */
  enterX: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as Ease },
  exitX: { duration: 0.5, ease: [0.45, 0, 0.55, 1] as Ease },
  distanceX: 140, // the headline's travel; deeper layers travel further
  parallax: 0.35, // each layer further down the slide travels +35 %

  /** Layer gaps: outgoing top layer first, the rest follow. */
  staggerExit: 0.09,
  staggerEnter: 0.11,
  /** Gap between items inside one layer (lines, cards, table rows). */
  staggerItem: 0.06,
  /** The incoming slide starts this long after the outgoing one begins to leave. */
  handoffY: 0.24,
  handoffX: 0.26,
  /** Smart animate: what persists glides, no bounce. */
  morph: { type: "spring", visualDuration: 0.8, bounce: 0 } as Transition,
  /**
   * PUSH: on a cut the whole page (background + content) moves as one unit and
   * the next page pushes it off: up on the intro, left in the case study.
   */
  push: { duration: 0.85, ease: [0.65, 0, 0.25, 1] as Ease },
  /** Inside an incoming page, each layer trails its page by this much (stage px). */
  pushTrail: 70,
};

export type MotionTokens = typeof DEFAULT_MOTION;

/** Live tokens (mutated by the tuner). */
export const M: MotionTokens = structuredClone(DEFAULT_MOTION);

/**
 * What the variants need at animation-start time.
 * dir +1 = forward, −1 = back. axis = the chapter's direction of travel.
 */
export const nav = { dir: 1 as 1 | -1, axis: "y" as "x" | "y", reduced: false, cut: false };

/**
 * Layers are ranks, not slots:
 *   0 headline · 1 supporting text · 2 media / cards / rail · 3 footer & meta
 * Timing uses the rank among the layers actually present on the slide.
 */
export type RiseCustom = {
  layer: number;
  layers: Set<number>;
  item: number; // index inside the layer
  build: boolean; // revealed by a click inside the slide (no layer delay)
  unbuild: boolean; // hidden again by stepping back inside the slide
  masked: boolean; // a headline line inside a clip mask
  push: boolean; // mounted with a page that is being pushed in (a cut)
};

function rank(c: RiseCustom) {
  const ranks = [...c.layers].sort((a, b) => a - b);
  return { rank: Math.max(0, ranks.indexOf(c.layer)), count: ranks.length };
}

/** Forward: top layer first. Back: the mirror, bottom layer first. */
function order(c: RiseCustom) {
  const { rank: r, count } = rank(c);
  return nav.dir > 0 ? r : count - 1 - r;
}

/** Where content sits when it is "ahead" (+1) or "behind" (−1) the viewer. */
function offset(c: RiseCustom, side: 1 | -1) {
  if (nav.axis === "x") {
    const d = M.distanceX * (1 + M.parallax * rank(c).rank) + c.item * 12;
    return { x: side * d, y: 0 };
  }
  if (c.masked) return { x: 0, y: side > 0 ? "118%" : "-118%" };
  return { x: 0, y: side * M.distanceY };
}

/** How far a layer trails its page during a push. */
function trail(c: RiseCustom) {
  const d = M.pushTrail * (rank(c).rank + 1) + c.item * 10;
  return nav.axis === "x" ? { x: nav.dir * d, y: 0 } : { x: 0, y: nav.dir * d };
}

/** Page transition for a push (both pages share it, so they stay joined). */
export const pushTransition = (): Transition =>
  nav.reduced ? { duration: 0.3, ease: "linear" } : { duration: M.push.duration, ease: M.push.ease };

const enter = () => (nav.axis === "x" ? M.enterX : M.enterY);
export const handoff = () => (nav.axis === "x" ? M.handoffX : M.handoffY);
/** Smart-animate transition; reduced motion jumps instead of travelling. */
export const morph = (): Transition => (nav.reduced ? { duration: 0 } : M.morph);
const exit = () => (nav.axis === "x" ? M.exitX : M.exitY);
const maskedY = (c: RiseCustom) => c.masked && nav.axis === "y";

/** The one variant set every entering / leaving element uses. */
export const riseVariants: Variants = {
  // Content waits "ahead": below (intro) or to the right (case study).
  // On a push, content stays opaque and only trails its page a little.
  hidden: (c: RiseCustom) =>
    nav.reduced
      ? { opacity: c.push ? 1 : 0, x: 0, y: 0 }
      : c.push
        ? { opacity: 1, ...trail(c) }
        : { opacity: maskedY(c) ? 1 : 0, ...offset(c, nav.dir) },
  shown: (c: RiseCustom) => ({
    opacity: 1,
    x: 0,
    y: 0,
    transition: nav.reduced
      ? { duration: 0.24, ease: "linear", delay: 0.16 }
      : c.push
        ? { duration: M.push.duration + 0.2, ease: M.push.ease, delay: order(c) * 0.05 + c.item * 0.03 }
        : {
          duration: enter().duration,
          ease: enter().ease,
          delay: c.build
            ? c.item * M.staggerItem
            : handoff() + order(c) * M.staggerEnter + c.item * M.staggerItem,
        },
  }),
  // Content leaves "behind": through the top (intro) or off to the left.
  // On a cut it rides its page rigidly, so nothing moves on its own.
  gone: (c: RiseCustom) =>
    nav.cut && !c.unbuild
      ? { transition: { duration: 0 } }
      : nav.reduced
      ? { opacity: 0, transition: { duration: 0.2 } }
      : {
          opacity: maskedY(c) ? 1 : 0,
          ...offset(c, nav.dir > 0 ? -1 : 1),
          transition: exitTransition(c.unbuild ? 0 : order(c) * M.staggerExit + c.item * M.staggerItem * 0.5),
        },
};

/**
 * Case-study exits fade out faster than they drift, so an outgoing heading is
 * gone before the incoming one (same line band) becomes visible.
 */
function exitTransition(delay: number): Transition {
  const e = exit();
  if (nav.axis === "x")
    return {
      x: { duration: e.duration, ease: e.ease, delay },
      opacity: { duration: 0.28, ease: [0.4, 0, 1, 1], delay },
    };
  return { duration: e.duration, ease: e.ease, delay };
}
