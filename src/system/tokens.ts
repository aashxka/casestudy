/**
 * Design tokens for the case-study deck, taken from the VERDIGRIS Figma file
 * (section 1860:5132, frames 1–11). Every number is STAGE pixels: the deck is
 * authored on a fixed 1280 × 832 canvas (the Figma frame) and scaled to fit.
 * The rules behind these numbers live in DESIGN_SYSTEM.md.
 */

export const STAGE = { width: 1280, height: 832 } as const;

/* ── Layout ───────────────────────────────────────────── */
export const grid = {
  margin: 60, // intro statement slides
  inset: 40, // case-study slides
  railLineX: 975, // centre of the timeline rail's dotted line
  railFocusY: 60, // a slide's first stop lands on this line
} as const;

/* ── Colour ───────────────────────────────────────────── */
export const color = {
  bubblegum: "#FFB5EE",
  aubergine: "#4C0B3A",
  pink: "#FFC4FC",
  paper: "#FFFFFF",
  graphite: "#1B1B1B",
  teal: "#0B4846",
  mint: "#C9F4E4",
  placeholder: "#EEF0EF", // every screen image is this grey until real shots land
  well: "#F2F4F3", // grey surface (criteria card, collage)
  fail: "#D93A3A", // the one semantic colour: a failed criterion
} as const;

/** A surface = one background + one ink. Nothing else on a slide. */
export const surfaces = {
  bubblegum: { bg: color.bubblegum, ink: color.aubergine },
  aubergine: { bg: color.aubergine, ink: color.pink },
  cover: { bg: color.paper, ink: color.graphite },
  paper: { bg: color.paper, ink: color.teal },
  mint: { bg: color.mint, ink: color.teal },
} as const;

export type SurfaceId = keyof typeof surfaces;

/* ── Type ─────────────────────────────────────────────── */
export const fonts = {
  display: `"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif`,
  text: `"Public Sans", system-ui, sans-serif`,
  // SF Pro in the Figma: the system stack renders it on macOS.
  ui: `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif`,
} as const;

/**
 * display  120  intro statements ("I’m Aashika.")
 * title     60  title slides: case-study cover, section dividers, thank-you
 * heading   40  the page heading on every other slide
 * quote     30  quotes and "how might we" statements
 * card      24  card titles
 * subtitle  24  the company line under a title
 * label     18  timeline titles, table headers, nav
 * body      16  card and table copy
 * meta      16  role / team rows, running label
 */
export const type = {
  display: { font: "display", size: 120, leading: 1.01, tracking: 0, weight: 800, opsz: 96 },
  title: { font: "display", size: 60, leading: 1.09, tracking: -0.01, weight: 600, opsz: 14 },
  heading: { font: "display", size: 40, leading: 1.09, tracking: -0.01, weight: 600, opsz: 14 },
  quote: { font: "display", size: 30, leading: 1.34, tracking: -0.005, weight: 500, opsz: 14 },
  card: { font: "display", size: 24, leading: 1.25, tracking: 0, weight: 500, opsz: 14 },
  subtitle: { font: "ui", size: 24, leading: 1.3, tracking: 0, weight: 510 },
  label: { font: "text", size: 18, leading: 1.2, tracking: 0, weight: 500 },
  body: { font: "ui", size: 16, leading: 1.75, tracking: 0, weight: 400 },
  meta: { font: "ui", size: 16, leading: 1.2, tracking: 0, weight: 510 },
} as const;

export type TypeToken = keyof typeof type;

/* ── Shape ────────────────────────────────────────────── */
export const radius = { card: 5, media: 6, panel: 16 } as const;
