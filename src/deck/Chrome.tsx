import { AnimatePresence, motion } from "motion/react";
import { handoff, M, nav } from "../system/motion";
import type { SectionId } from "./types";

/**
 * Persistent chrome lives above the slides. It never travels with a cut;
 * it only appears, disappears, or changes the one thing that changed.
 */

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "context", label: "context" },
  { id: "problem", label: "problem space" },
  { id: "research", label: "research" },
  { id: "pivot", label: "pivot" },
  { id: "solution", label: "solution" },
  { id: "learnings", label: "learnings" },
];

/** Case-study progress nav, pinned bottom-left (Figma 1860:6450). */
export function SectionNav({ active }: { active?: SectionId }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.nav
          key="section-nav"
          className="section-nav"
          aria-label="Case study sections"
          initial={nav.reduced ? { opacity: 0 } : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0, transition: { ...M.enterX, delay: handoff() + 0.2 } }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
        >
          {SECTIONS.map((s) => (
            <span
              key={s.id}
              className="section-nav__item"
              data-active={s.id === active || undefined}
              aria-current={s.id === active ? "step" : undefined}
            >
              {s.label}
            </span>
          ))}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

/** "Aashika" running label, top-left on the intro's inner slides. */
export function RunningLabel({ text, ink }: { text?: string; ink: string }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.p
          key="running-label"
          className="running-label"
          style={{ color: ink }}
          initial={{ opacity: 0, y: nav.reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0, transition: { ...M.enterY, delay: handoff() } }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {text}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
