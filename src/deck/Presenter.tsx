import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Chevron, usePreload } from "./Audience";
import { notesFor, notesMarkdown, notesSource, rawNotesFor, saveNote } from "./notes";
import { Prototype } from "./Prototype";
import { Player, Stage, Still } from "./Stage";
import { autoAdvances, autoDelay, caseCardTarget, navTarget, nextIndex, sections, slides } from "./slides";
import { useDeck, useKeys, useSlideLinks } from "./useDeck";

/**
 * Presenter view (like Figma Slides): the live slide, what comes next, your
 * notes, a timer, and every slide below, grouped by section. Drives the
 * audience window, which you open from here and drag to the shared screen.
 */
export function Presenter() {
  const { nav, goto, next, prev, reduced, proto, openProto, audienceOpen } = useDeck("presenter");
  const closeProto = useCallback(() => openProto(null), [openProto]);
  useKeys(next, prev, goto, !!proto, closeProto);
  useSlideLinks(openProto);
  usePreload();
  const i = nav.index;
  const slide = slides[i];
  const groups = useMemo(sections, []);
  const sectionLabel = groups.find((g) => g.items.some((it) => it.index === i))?.label;
  const timer = useTimer(nav.nonce);

  return (
    <div className="presenter">
      <header className="pv-bar">
        <Timer {...timer} />
        <div className="pv-where">
          <span className="pv-section">{sectionLabel}</span>
          <span className="pv-count">
            Slide {i + 1} <span className="pv-dim">of {slides.length}</span>
          </span>
          <span className="pv-dim pv-frame">Figma {slide.name}</span>
        </div>
        <div className="pv-actions">
          <Clock />
          <button type="button" className="pv-btn" onClick={() => openAudience(i)}>
            {audienceOpen ? "Audience view is open" : "Open audience view"}
          </button>
        </div>
      </header>

      <main className="pv-main">
        <section className="pv-current" aria-label="Current slide">
          <div
            className="pv-slide"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) return;
              const section = navTarget(e.target, i);
              if (section != null) return goto(section);
              const study = caseCardTarget(e.target, i, e.clientX);
              if (study != null) return goto(study);
              if (e.shiftKey) prev();
              else next();
            }}
          >
            <Stage>{(view) => <Player nav={nav} view={view} reduced={reduced} />}</Stage>
          </div>
          <div className="pv-nav">
            <button type="button" className="pv-icon" aria-label="Previous slide" onClick={prev} disabled={i === 0}>
              <Chevron flip />
            </button>
            <button type="button" className="pv-icon" aria-label="Next slide" onClick={next} disabled={!slides[nextIndex(i)]}>
              <Chevron />
            </button>
            {proto && audienceOpen ? (
              <span className="pv-proto">
                Prototype is open on the audience screen
                <button type="button" className="pv-btn pv-btn-quiet" onClick={closeProto}>
                  Back to slides
                </button>
              </span>
            ) : autoAdvances(i) ? (
              <span className="pv-auto">Advances by itself after {autoDelay(i)} ms</span>
            ) : null}
          </div>
        </section>

        <aside className="pv-side">
          <div className="pv-label">Next</div>
          <div className="pv-next" onClick={next}>
            {slides[nextIndex(i)] ? <Still slide={slides[nextIndex(i)]} /> : <div className="pv-end">End of deck</div>}
          </div>
          <Notes name={slide.name} />
        </aside>
      </main>

      <Filmstrip current={i} goto={goto} groups={groups} />
      {/* With no audience window open, the prototype opens here, full screen. */}
      <Prototype url={audienceOpen ? null : proto} onClose={closeProto} />
    </div>
  );
}

function openAudience(i: number) {
  const url = `${location.pathname}#${i + 1}`;
  const w = window.open(url, "aashika-deck-audience", "popup,width=1280,height=832");
  if (!w) alert(`Allow pop-ups, or open this in a new window:\n${location.origin}${url}`);
}

/* ── Notes: read at a glance, click to edit ─────────────────────────────── */

function Notes({ name }: { name: string }) {
  const source = notesSource(name);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(() => rawNotesFor(source));
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setText(rawNotesFor(source));
    setEditing(false);
  }, [source]);
  const shown = editing ? text : notesFor(name);

  return (
    <div className="pv-notes">
      <div className="pv-label pv-notes-head">
        <span>
          Notes
          {source !== name && <span className="pv-shared"> · same as slide {source}</span>}
        </span>
        <span className="pv-notes-actions">
          {!editing && (
            <button type="button" className="pv-link" onClick={() => setEditing(true)}>
              Edit
            </button>
          )}
          <button
            type="button"
            className="pv-link"
            title="Copies every note as markdown, to paste into src/notes.md"
            onClick={async () => {
              await navigator.clipboard.writeText(notesMarkdown());
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
          >
            {copied ? "Copied" : "Copy all notes"}
          </button>
        </span>
      </div>
      {editing ? (
        <textarea
          className="pv-notes-text"
          autoFocus
          value={shown}
          spellCheck
          onChange={(e) => {
            setText(e.target.value);
            saveNote(source, e.target.value);
          }}
          onBlur={() => setEditing(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") (e.target as HTMLTextAreaElement).blur();
          }}
        />
      ) : (
        <div
          className="pv-notes-read"
          role="button"
          tabIndex={0}
          aria-label="Notes — click to edit"
          onClick={() => setEditing(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              setEditing(true);
            }
          }}
        >
          {shown.trim() ? <NotesBody text={shown} /> : <p className="pv-notes-empty">Click to add notes for this slide.</p>}
        </div>
      )}
    </div>
  );
}

/** "- point", "[cue]", "→ hand-off", "⏱ 30 s", **bold** */
function NotesBody({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let list: ReactNode[] = [];
  const flush = () => {
    if (list.length) out.push(<ul key={`ul${out.length}`}>{list}</ul>);
    list = [];
  };
  text.split("\n").forEach((line, i) => {
    const l = line.trim();
    if (!l) return flush();
    if (/^[-*•] /.test(l)) return void list.push(<li key={i}>{inline(l.slice(2))}</li>);
    flush();
    if (l.startsWith("⏱")) out.push(<div key={i} className="pv-time-tag">{l.replace(/^⏱\s*/, "")}</div>);
    else if (/^\[.*\]$/.test(l)) out.push(<p key={i} className="pv-cue">{inline(l.slice(1, -1))}</p>);
    else if (l.startsWith("→")) out.push(<p key={i} className="pv-handoff">{inline(l)}</p>);
    else out.push(<p key={i}>{inline(l)}</p>);
  });
  flush();
  return <>{out}</>;
}

function inline(s: string): ReactNode {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

/* ── Filmstrip ──────────────────────────────────────────────────────────── */

function Filmstrip({ current, goto, groups }: { current: number; goto: (i: number) => void; groups: ReturnType<typeof sections> }) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>(`[data-i="${current}"]`);
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [current]);
  return (
    <nav className="pv-strip" ref={strip} aria-label="All slides">
      {groups.map((g) => (
        <div key={`${g.id}-${g.items[0].slide.name}`} className="pv-group">
          <div className="pv-group-label">{g.label}</div>
          <div className="pv-group-row">
            {g.items.map(({ slide, index }) =>
              index < 0 ? (
                <div key={slide.name} className="pv-thumb is-hidden" title={`Figma ${slide.name} — hidden in the show`}>
                  <Still slide={slide} />
                  <span className="pv-thumb-num">Hidden</span>
                </div>
              ) : (
                <button
                  key={slide.name}
                  type="button"
                  data-i={index}
                  className={`pv-thumb${index === current ? " is-current" : ""}`}
                  onClick={() => goto(index)}
                  aria-label={`Slide ${index + 1}`}
                  aria-current={index === current ? "true" : undefined}
                >
                  <Still slide={slide} />
                  <span className="pv-thumb-num">{index + 1}</span>
                </button>
              ),
            )}
          </div>
        </div>
      ))}
    </nav>
  );
}

/* ── Timer: starts by itself on your first move; pause and reset any time ── */

function useTimer(nonce: number) {
  const [start, setStart] = useState<number | null>(null);
  const [paused, setPaused] = useState(0);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const first = useRef(nonce);
  useEffect(() => {
    if (nonce !== first.current) setStart((s) => s ?? Date.now());
  }, [nonce]);
  return {
    start,
    pausedAt,
    paused,
    toggle: () => {
      if (start == null) setStart(Date.now());
      else if (pausedAt == null) setPausedAt(Date.now());
      else {
        setPaused((p) => p + Date.now() - pausedAt);
        setPausedAt(null);
      }
    },
    reset: () => {
      setStart(null);
      setPaused(0);
      setPausedAt(null);
      first.current = Number.NaN;
    },
  };
}

function Timer({ start, pausedAt, paused, toggle, reset }: ReturnType<typeof useTimer>) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(t);
  }, []);
  const now = pausedAt ?? Date.now();
  const ms = start == null ? 0 : now - start - paused;
  const s = Math.floor(ms / 1000);
  const label = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const running = start != null && pausedAt == null;
  return (
    <div className="pv-timer">
      <span className={`pv-time${running ? " is-running" : ""}`} aria-label={`Elapsed ${label}`}>
        {label}
      </span>
      <button type="button" className="pv-btn pv-btn-quiet" onClick={toggle}>
        {start == null ? "Start" : running ? "Pause" : "Resume"}
      </button>
      {start != null && (
        <button type="button" className="pv-btn pv-btn-quiet" onClick={reset}>
          Reset
        </button>
      )}
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return <span className="pv-dim pv-clock">{now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>;
}
