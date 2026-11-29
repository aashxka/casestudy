import raw from "../notes.md?raw";
import { allSlides } from "./slides";

/**
 * Presenter notes: src/notes.md, one "## <Figma frame> · <label>" section per
 * slide ("= 82" reuses slide 82's notes). Anything typed in the presenter view
 * is layered on top and saved in this browser until copied back into notes.md.
 */
const KEY = "aashika-deck-notes";

const header = raw.match(/<!--[\s\S]*?-->/)?.[0] ?? "";
const fromFile: Record<string, string> = {};
const labels: Record<string, string> = {};
raw
  .replace(/<!--[\s\S]*?-->/g, "")
  .split(/^## /m)
  .slice(1)
  .forEach((block) => {
    const nl = block.indexOf("\n");
    const [name, ...label] = block.slice(0, nl).split(" · ");
    fromFile[name.trim()] = block.slice(nl + 1).trim();
    if (label.length) labels[name.trim()] = label.join(" · ").trim();
  });

function edits(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** The text as written (an "= 82" line stays as is). */
export const rawNotesFor = (name: string) => edits()[name] ?? fromFile[name] ?? "";

/** The text to show: "= 82" follows slide 82's notes. */
export function notesFor(name: string, depth = 0): string {
  const text = rawNotesFor(name);
  const alias = text.match(/^=\s*([\d.]+)\s*$/);
  return alias && depth < 3 ? notesFor(alias[1], depth + 1) : text;
}

/** Notes that are shared ("= 82") are edited at their source. */
export const notesSource = (name: string) => rawNotesFor(name).match(/^=\s*([\d.]+)\s*$/)?.[1] ?? name;

export function saveNote(name: string, text: string) {
  const all = edits();
  all[name] = text;
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function notesMarkdown() {
  const body = allSlides
    .map((s) => `## ${s.name}${labels[s.name] ? ` · ${labels[s.name]}` : ""}\n${rawNotesFor(s.name)}`.trimEnd())
    .join("\n\n");
  return `${header}\n\n${body}\n`;
}
