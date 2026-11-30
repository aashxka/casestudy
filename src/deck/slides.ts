import data from "./frames.json";
import type { DeckData, SlideData } from "./types";
import { CASE_STUDIES, withCaseStudies } from "./cases";

const deck = withCaseStudies(data as unknown as DeckData);
export const styles = deck.styles;

/** Hidden slides stay in Figma and in the presenter filmstrip (dimmed), but are skipped in the show. */
export const HIDDEN = new Set(["54", "55", "56", "57", "58", "59"]);
export const allSlides = deck.slides;
/** On Case studies (Figma 14), each card opens its case study (its first slide). */
export const CASE_CARDS: Record<string, string> = { "Card 1": "7", "Card 2": "165" };
/** Each case study's first and last slide, and the card it grows out of / shrinks back into. */
export const STUDY_CARD: Record<string, string> = { "7": "Card 1", "68": "Card 1", "165": "Card 2", "193": "Card 2" };
/** Her ask (2026-11-29): a case study ends on its Thank you, and the next click goes back to the cards. */
const NEXT_TO: Record<string, string> = { "68": "14", "193": "14" };
const PREV_TO: Record<string, string> = { "165": "14" };
const at = (name: string) => slides.findIndex((s) => s.name === name);
export const nextIndex = (i: number) => (NEXT_TO[slides[i]?.name] ? at(NEXT_TO[slides[i].name]) : i + 1);
export const prevIndex = (i: number) => (PREV_TO[slides[i]?.name] ? at(PREV_TO[slides[i].name]) : i - 1);

const navOf = (s: SlideData | undefined) => s?.root.c?.find((n) => n.t === "NAV");

/**
 * A click on a section in the bottom nav: the first slide of that section, in
 * the same case study (the one whose nav has the same items). Null when the
 * click was not on the nav.
 */
export function navTarget(target: EventTarget | null, index: number): number | null {
  const item = target instanceof Element ? target.closest<HTMLElement>("[data-nav]") : null;
  const here = navOf(slides[index]);
  if (!item || !here) return null;
  const set = JSON.stringify(here.items ?? null);
  const i = slides.findIndex((s) => {
    const n = navOf(s);
    return !!n && JSON.stringify(n.items ?? null) === set && n.active === item.dataset.nav;
  });
  return i >= 0 ? i : index;
}

/** The slide a click on a case-study card opens, or null when the click was elsewhere. */
export function caseCardTarget(target: EventTarget | null, index: number, clientX?: number): number | null {
  if (slides[index]?.name !== "14" || !(target instanceof Element)) return null;
  const card = target.closest<HTMLElement>(Object.keys(CASE_CARDS).map((k) => `[data-layer="${k}"]`).join(", "));
  let key = card?.dataset.layer;
  // Coming from 13 the cards rise ~2 s after the click, and a click before they land hits the page,
  // not a card (it used to fall through to "next", i.e. the Verdigris study). Each card owns its half.
  if (!key && clientX != null) {
    const r = target.closest(".stage-box")?.querySelector<HTMLElement>(".stage")?.getBoundingClientRect();
    if (r?.width) key = ((clientX - r.left) / r.width) * STAGE.width < STAGE.width / 2 ? "Card 1" : "Card 2";
  }
  const i = key ? at(CASE_CARDS[key]) : -1;
  return i >= 0 ? i : null;
}
/** Chapter dividers (Figma names): #E1EEF1, the chapter title rises from a mask as it fades in. */
export const DIVIDERS = new Set(["9", "18", "45", "48", "65", "68"]);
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

export function kindOf(toIndex: number): Kind {
  const to = slides[toIndex];
  const from = slides[toIndex - 1];
  if (!from) return { type: "push", axis: "x" };
  const f = from.name;
  if (f === "13") return { type: "push", axis: "y", lateCards: true };
  if (f === "14") return { type: "expand", from: STUDY_CARD[to.name] ?? "Card 1" };
  if (f === "41" || f === "42") return { type: "smart", collage: true };
  // the walk-off: standing participants leave one at a time; on 84 the four who stay cheer
  if (f.startsWith("83")) return { type: "smart", walk: true };
  if (SMART.has(f)) return { type: "smart" };
  return { type: "push", axis: "x" };
}
/** Smart animate (Figma-style matching) from these slides to the next: title page → role / team,
 *  user goals → user pains, platform → storefront. */
const SMART = new Set(["7", "165", "163", "170"]);

/** The walk-off plays by itself: 83 → 83.1 … 83.8 → 84, 90 ms after each step lands (her ask: quick). */
const AUTO_FROM = new Set(["83", "83.1", "83.2", "83.3", "83.4", "83.5", "83.6", "83.7", "83.8"]);
export const autoDelay = (_index: number) => 90;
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
