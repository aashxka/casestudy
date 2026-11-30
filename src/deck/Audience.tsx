import { useCallback, useEffect, useState } from "react";
import { Prototype } from "./Prototype";
import { Player, Stage } from "./Stage";
import { allImages, caseCardTarget, navTarget, slides } from "./slides";
import { useDeck, useKeys, useSlideLinks } from "./useDeck";

/**
 * The view you share. Click anywhere (or → / space) for the next slide,
 * shift-click or ← to go back. The slide number and arrows sit bottom-right.
 */
/** ?clean hides the counter (used for pixel checks against Figma). */
const clean = new URLSearchParams(location.search).has("clean");

export function Audience() {
  const { nav, goto, next, prev, reduced, proto, openProto } = useDeck("audience");
  const closeProto = useCallback(() => openProto(null), [openProto]);
  useKeys(next, prev, goto, !!proto, closeProto);
  useSlideLinks(openProto);
  usePreload();
  const idle = useIdleCursor();
  const slide = slides[nav.index];

  return (
    <>
      <div
        className={`audience${idle ? " is-idle" : ""}${clean ? " is-clean" : ""}`}
        style={{ background: slide.bg }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return;
          const section = navTarget(e.target, nav.index);
          if (section != null) return goto(section);
          const study = caseCardTarget(e.target, nav.index, e.clientX);
          if (study != null) return goto(study);
          if (e.shiftKey) prev();
          else next();
        }}
      >
        <Stage letterbox className="fill">
          {(view) => (
            <>
              <Player nav={nav} view={view} reduced={reduced} />
            </>
          )}
        </Stage>
      </div>
      <Prototype url={proto} onClose={closeProto} />
    </>
  );
}

export function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden style={{ transform: flip ? "scaleX(-1)" : undefined }}>
      <path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Fetch every image up front so no slide ever arrives half-loaded. */
export function usePreload() {
  useEffect(() => {
    const imgs = allImages().map((src) => {
      const i = new Image();
      i.decoding = "async";
      i.src = src;
      return i;
    });
    return () => imgs.forEach((i) => (i.src = ""));
  }, []);
}

/** Hide the cursor after two still seconds so it never sits on a shared slide. */
function useIdleCursor() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let t = 0;
    const wake = () => {
      setIdle(false);
      clearTimeout(t);
      t = window.setTimeout(() => setIdle(true), 2000);
    };
    wake();
    addEventListener("mousemove", wake);
    return () => {
      clearTimeout(t);
      removeEventListener("mousemove", wake);
    };
  }, []);
  return idle;
}
