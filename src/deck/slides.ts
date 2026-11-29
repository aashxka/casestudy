import data from "./frames.json";
import type { DeckData, SlideData } from "./types";
import { CASE_STUDIES, withCaseStudies } from "./cases";

const deck = withCaseStudies(data as unknown as DeckData);
export const styles = deck.styles;

/** Hidden slides stay in Figma and in the presenter filmstrip (dimmed), but are skipped in the show. */
export const HIDDEN = new Set(["54", "55", "56", "57", "58", "59"]);
export const allSlides = deck.slides;
/**
 * Layers a click should not advance from: on Case studies (Figma 14) only the
 * Verdigris card opens its case study; the Elastic Path one has no slides here.
 */
export const NO_CLICK = '[data-layer="Card 2"]';
/** Chapter dividers (Figma names): #E1EEF1, the chapter title rises from a mask as it fades in. */
export const DIVIDERS = new Set(["9", "18", "24", "40", "45", "48", "65", "68"]);
export const slides = deck.slides.filter((s) => !HIDDEN.has(s.name));
export const STAGE = { width: 1280, height: 832 } as const;

/**
 * How each slide arrives from the one before it (forward). Going back plays
 * the same transition in reverse. Wired from the Figma prototype links, with
 * her direction on top:
 *  - intro travels UP, the case study travels LEFT;
 *  - anything identical on both slides stays put; only what is new moves;
 *  - 82 → 84 plays on its own (After delay), everything else is a click.
 */
export type Kind =
  | { type: "push"; axis: "x" | "y"; lateCards?: boolean }
  | { type: "smart"; walk?: boolean; intro?: boolean; collage?: boolean }
  | { type: "expand"; from: string };

const SMART = new Set(["16", "21", "25", "22", "66", "79", "80", "81", "82", "83", "41", "42"].map((s) => s));

export function kindOf(toIndex: number): Kind {
  const to = slides[toIndex];
  const from = slides[toIndex - 1];
  if (!from) return { type: "push", axis: "x" };
  const f = from.name;
  if (f === "1" || f === "2") return { type: "push", axis: "y" };
  if (f === "3" || f === "4" || f === "12") return { type: "smart", intro: true };
  if (f === "13") return { type: "push", axis: "y", lateCards: true };
  if (f === "14") return { type: "expand", from: "Card 1" };
  if (f === "7") return { type: "smart" };
  if (f.startsWith("83") || f === "82") return { type: "smart", walk: to.name !== "83" };
  if (f === "41" || f === "42") return { type: "smart", collage: true };
  if (SMART.has(f)) return { type: "smart" };
  return { type: "push", axis: "x" };
}

/** 2 → 3 and 83 → 83.1 … 83.8 → 84 advance by themselves after a pause:
 *  180 ms after "I'm Aashika." lands; 90 ms between participants (her ask: twice as quick). */
export const AUTO_DELAY_MS = 180;
export const autoDelay = (index: number) => (slides[index]?.name === "2" ? AUTO_DELAY_MS : AUTO_DELAY_MS / 2);
const AUTO_FROM = new Set(["2", "83", "83.1", "83.2", "83.3", "83.4", "83.5", "83.6", "83.7", "83.8"]);
export const autoAdvances = (index: number) => AUTO_FROM.has(slides[index]?.name);

/** Presenter filmstrip groups, in deck order (sections from the Figma nav). */
export const SECTION_LABELS: Record<string, string> = {
  intro: "Intro",
  "case studies": "Case studies",
  context: "Context",
  "problem space": "Problem space",
  research: "Research",
  pivot: "Pivot",
  design: "Design",
  learnings: "Learnings",
};

export function sections() {
  const out: { id: string; label: string; items: { slide: SlideData; index: number }[] }[] = [];
  allSlides.forEach((slide) => {
    const item = { slide, index: slides.indexOf(slide) };
    const last = out[out.length - 1];
    if (last?.id === slide.section) last.items.push(item);
    else out.push({ id: slide.section, label: SECTION_LABELS[slide.section] ?? slide.section, items: [item] });
  });
  return out;
}

/** Every image the deck uses, so they can be fetched before they are needed. */
export function allImages() {
  const set = new Set<string>();
  const walk = (n: DeckData["slides"][number]["root"]) => {
    n.f?.forEach((p) => p.src && set.add(p.src));
    if (n.src) set.add(n.src);
    n.c?.forEach(walk);
  };
  slides.forEach((s) => walk(s.root));
  return [...set];
}

/* Case studies kept in their own files (cases.ts) bring their own dividers and filmstrip labels. */
for (const study of CASE_STUDIES) {
  study.dividers.forEach((name) => DIVIDERS.add(name));
  Object.assign(SECTION_LABELS, study.sections);
}
