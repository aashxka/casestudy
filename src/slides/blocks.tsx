import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { Lines, Rise, useScene } from "../deck/scene";
import { M, nav } from "../system/motion";

/**
 * Case-study building blocks (VERDIGRIS frames 7–11 style).
 * 40 px inset · title slides 60 px · every other page heading 40 px.
 */
export const X = 40;
export const CONTENT_TOP = 140;
export const CONTENT_BOTTOM = 832 - 40 - 36 - 40; // above the section nav

/** 40 px page heading, top-left. */
export function Heading({ lines, show = true }: { lines: string[]; show?: boolean }) {
  return <Lines lines={lines} token="heading" show={show} className="abs" style={{ left: X, top: X }} />;
}

/** 60 px title, top-left — covers, dividers, thank-you. */
export function Title({ lines, sub }: { lines: string[]; sub?: ReactNode }) {
  return (
    <div className="abs" style={{ left: X, top: X }}>
      <Lines lines={lines} token="title" as="h1" />
      {sub && (
        <Rise layer={1} style={{ marginTop: 16 }}>
          {sub}
        </Rise>
      )}
    </div>
  );
}

/** A centred row of things that share one layer and stagger. */
export function Row({
  top,
  gap = 28,
  children,
  style,
}: {
  top: number;
  gap?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className="abs"
      style={{ left: 0, right: 0, top, display: "flex", justifyContent: "center", gap, ...style }}
    >
      {children}
    </div>
  );
}

/** Teal fact card (frame 10). */
export function Card({
  title,
  children,
  item = 0,
  layer = 2,
  at = 0,
  show = true,
  glyph,
  style,
}: {
  title?: ReactNode;
  children?: ReactNode;
  item?: number;
  layer?: number;
  at?: number;
  show?: boolean;
  glyph?: boolean;
  style?: CSSProperties;
}) {
  return (
    <Rise layer={layer} item={item} at={at} show={show} className="card" style={{ width: 293, minHeight: 244, ...style }}>
      <div>
        {glyph && <div className="glyph" style={{ marginBottom: 18 }} />}
        {title && <h3 className="t-card">{title}</h3>}
      </div>
      {children && <div className="t-body">{children}</div>}
    </Rise>
  );
}

/** Mint step card for things that happened in time (process, weeks). */
export function Step({
  tag,
  text,
  keyStep,
  item = 0,
  at = 0,
  width = 196,
}: {
  tag: string;
  text: string;
  keyStep?: boolean;
  item?: number;
  at?: number;
  width?: number;
}) {
  return (
    <Rise layer={2} item={item} at={at} className={`card card--step${keyStep ? " is-key" : ""}`} style={{ width }}>
      <span className="step-tag">{tag}</span>
      <span className="t-body" style={{ lineHeight: 1.4 }}>
        {text}
      </span>
    </Rise>
  );
}

/** Grey stand-in for a product screen until the real shot is dropped in. */
export function Screen({ style, radius = 6 }: { style?: CSSProperties; radius?: number }) {
  return <div className="placeholder" style={{ borderRadius: radius, ...style }} />;
}

/** Annotation: dotted leader from the screen edge, a dot, then the note. */
export function Note({ text, width = 300, item }: { text: string; width?: number; item: number }) {
  return (
    <Rise layer={2} item={item} className="note">
      <span className="note__leader" style={{ minWidth: 40 }} />
      <span className="note__dot" />
      <span className="t-body" style={{ width, lineHeight: 1.5 }}>
        {text}
      </span>
    </Rise>
  );
}

/** A plain data table that enters row by row. */
export function Table({
  head,
  rows,
  widths,
  layer = 2,
}: {
  head: string[];
  rows: string[][];
  widths: number[];
  layer?: number;
}) {
  return (
    <table className="table">
      <colgroup>
        {widths.map((w, i) => (
          <col key={i} style={{ width: w }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>
                <Rise layer={layer} item={i}>
                  {c}
                </Rise>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A simple standing figure (stand-in for the pixel-art participants). */
export function Person() {
  return (
    <svg width="22" height="58" viewBox="0 0 22 58" aria-hidden>
      <circle cx="11" cy="7" r="6.5" fill="currentColor" />
      <rect x="3" y="16" width="16" height="22" rx="6" fill="currentColor" />
      <rect x="4.5" y="35" width="5" height="22" rx="2.5" fill="currentColor" />
      <rect x="12.5" y="35" width="5" height="22" rx="2.5" fill="currentColor" />
    </svg>
  );
}

/** Nine participants; the ones past `remaining` walk off to the left. */
export function People({ remaining = 9, style }: { remaining?: number; style?: CSSProperties }) {
  return (
    <Rise layer={3} className="abs" style={{ display: "flex", gap: 18, ...style }}>
      {Array.from({ length: 9 }, (_, i) => {
        const here = i < remaining;
        return (
          <motion.div
            key={i}
            initial={false}
            animate={{ opacity: here ? 0.85 : 0, x: here || nav.reduced ? 0 : -36 }}
            transition={{ ...M.exitX, delay: here ? 0 : (8 - i) * 0.05 }}
          >
            <Person />
          </motion.div>
        );
      })}
    </Rise>
  );
}

/** The scene's current build step (for components that react to clicks). */
export function useStep() {
  return useScene().step;
}
