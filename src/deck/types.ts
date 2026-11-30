/**
 * Slide data, generated from the VERDIGRIS Figma file (section "new",
 * 1870:49704) by scripts/normalize.py. Every number is stage pixels on the
 * 1280 × 832 Figma frame.
 */

export type TextStyle = {
  /** b = Bricolage Grotesque, sf = SF Pro (system font on macOS) */
  f: "b" | "sf";
  sz: number;
  w: number;
  opsz?: number;
  /** line height in px; null = normal */
  lh: number | null;
  ls?: string;
  c: string;
  u?: 1;
  href?: string;
  li?: "ORDERED" | "UNORDERED";
};

export type Paint = {
  c?: string;
  src?: string;
  mode?: string;
  /** Figma imageTransform for CROP: [a, b, tx, c, d, ty] */
  crop?: number[];
  o?: number;
};

export type FNode = {
  /** layer name — smart animate matches on it, like Figma */
  k: string;
  /** FRA GRO INS REC ELL TEX NAV IMG ICON VLN HLN, PH = image placeholder (tx says what goes there) */
  t: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  /** uniform scale about the top-left corner (a live layer shown smaller, e.g. the collage table) */
  sc?: number;
  o?: number;
  bm?: string;
  whiteToAlpha?: boolean;
  f?: Paint[];
  /** stroke; `dash` = Figma dash pattern [dash, gap] */
  st?: { c: string; w: number | number[]; a: string; dash?: number[] };
  /** CSS filter, e.g. light line art on a dark card (DESIGN_SYSTEM.md → Theme v2) */
  filter?: string;
  r?: number | number[];
  clip?: 1;
  sh?: string;
  blur?: number;
  bblur?: number;
  tx?: string;
  /** text auto-resize: W = hug width, H = fixed width, N = fixed box */
  ar?: string;
  ha?: string;
  va?: string;
  ps?: number;
  sg?: [number, number, number][];
  /** first number of an ordered list */
  start?: number;
  /** NAV: lit section */
  active?: string;
  /** NAV: its own sections as [label, x, slot width]; the Verdigris ones otherwise */
  items?: [string, number, number][];
  src?: string;
  icon?: string;
  /** DS: a live design-system part (DesignSystem.tsx), by name */
  ds?: string;
  /** VLN / HLN line colour; NAV text colour */
  color?: string;
  dash?: number;
  c?: FNode[];
};

export type SlideData = {
  /** Figma frame name, e.g. "83.4" */
  name: string;
  bg: string;
  /** colour for chrome drawn over the slide (counter, arrows) */
  ink: string;
  section: string;
  root: FNode;
};

export type DeckData = { styles: TextStyle[]; slides: SlideData[] };

/** A case study kept in its own file and merged into the deck (src/deck/cases.ts). */
export type CaseStudyData = DeckData & {
  /** the Figma frame it goes in front of */
  before: string;
  /** its chapter dividers (the title rises from a mask, as on the Verdigris ones) */
  dividers: string[];
  /** presenter filmstrip labels for its sections */
  sections: Record<string, string>;
};
