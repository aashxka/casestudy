import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { nav, pushTransition } from "../system/motion";
import { STAGE, surfaces } from "../system/tokens";
import { RunningLabel, SectionNav } from "./Chrome";
import { SceneContext } from "./scene";
import type { SlideDef } from "./types";

const Tuner = lazy(() => import("./Tuner"));
const params = new URLSearchParams(location.search);
const tuning = params.has("tune");
/** ?reduced previews the reduced-motion path without changing OS settings. */
const forceReduced = params.has("reduced");

type Pos = { index: number; step: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function fromHash(slides: SlideDef[]): Pos {
  const m = location.hash.match(/^#(\d+)(?:\.(\d+))?$/);
  if (!m) return { index: 0, step: 0 };
  const index = clamp(Number(m[1]) - 1, 0, slides.length - 1);
  return { index, step: clamp(Number(m[2] ?? 0), 0, slides[index].steps ?? 0) };
}

export function Deck({ slides }: { slides: SlideDef[] }) {
  const [pos, setPos] = useState<Pos>(() => fromHash(slides));
  const posRef = useRef(pos);
  nav.reduced = !!useReducedMotion() || forceReduced;
  const scale = useStageScale();
  const idle = useIdleCursor();

  const slide = slides[pos.index];
  const sceneKey = slide.scene ?? slide.id;
  const surface = surfaces[slide.surface];
  const stageStyle = { width: STAGE.width, height: STAGE.height, transform: `scale(${scale})` };

  /** Every move sets direction + axis first, so variants read them at start. */
  const move = useCallback(
    (to: Pos, dir: 1 | -1) => {
      const from = posRef.current;
      if (to.index === from.index && to.step === from.step) return;
      nav.dir = dir;
      const later = slides[Math.max(to.index, from.index)];
      nav.axis = later.chapter === "case" ? "x" : "y";
      const key = (i: number) => slides[i].scene ?? slides[i].id;
      nav.cut = key(to.index) !== key(from.index);
      posRef.current = to;
      setPos(to);
    },
    [slides],
  );

  const next = useCallback(() => {
    const p = posRef.current;
    const steps = slides[p.index].steps ?? 0;
    if (p.step < steps) move({ index: p.index, step: p.step + 1 }, 1);
    else if (p.index < slides.length - 1) move({ index: p.index + 1, step: 0 }, 1);
  }, [slides, move]);

  const prev = useCallback(() => {
    const p = posRef.current;
    if (p.step > 0) move({ index: p.index, step: p.step - 1 }, -1);
    else if (p.index > 0) move({ index: p.index - 1, step: slides[p.index - 1].steps ?? 0 }, -1);
  }, [slides, move]);

  // Keyboard: the presenter's remote sends arrows / page keys.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest("input, textarea, select, [contenteditable], .dialkit-root, [data-dialkit]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) {
        e.preventDefault();
        prev();
      } else if (k === "Home") move({ index: 0, step: 0 }, -1);
      else if (k === "End") move({ index: slides.length - 1, step: 0 }, 1);
      else if (k === "f" || k === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, move, slides.length]);

  // #12 or #12.2 deep-links a slide (and a build step) for rehearsal.
  useEffect(() => {
    const h = `#${pos.index + 1}${pos.step ? `.${pos.step}` : ""}`;
    if (location.hash !== h) history.replaceState(null, "", h);
  }, [pos]);
  useEffect(() => {
    const onHash = () => {
      const to = fromHash(slides);
      move(to, to.index >= posRef.current.index ? 1 : -1);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [slides, move]);

  return (
    <div
      className={`viewport${idle ? " is-idle" : ""}`}
      // Behind the pages: the incoming colour, so a push that is interrupted
      // mid-flight never opens a gap of another colour between pages.
      style={{ background: surface.bg }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a, button, .dialkit-root, [data-dialkit]")) return;
        if (e.shiftKey) prev();
        else next();
      }}
    >
      {/* A cut PUSHES: the whole page (background + content) moves as one unit,
          and the next page arrives joined to it, so there is never a seam. */}
      <AnimatePresence initial={false}>
        <Page key={sceneKey} bg={surface.bg}>
          <div
            className="stage"
            style={stageStyle}
            aria-roledescription="slide"
            aria-label={`Slide ${pos.index + 1} of ${slides.length}`}
          >
            <SceneFrame step={pos.step} ink={surface.ink}>
              {slide.render({ step: pos.step })}
            </SceneFrame>
          </div>
        </Page>
      </AnimatePresence>
      {/* Persistent chrome sits above the pages and never moves with them. */}
      <div className="stage stage--chrome" style={stageStyle}>
        <RunningLabel text={slide.label} ink={surface.ink} />
        <SectionNav active={slide.section} />
      </div>
      {tuning && (
        <Suspense fallback={null}>
          <Tuner />
        </Suspense>
      )}
    </div>
  );
}

/** One mounted scene. Its layer registry decides stagger order. */
function SceneFrame({ step, ink, children }: { step: number; ink: string; children: ReactNode }) {
  const layers = useRef(new Set<number>()).current;
  // True only while the scene's first render happens (it arrived with a cut).
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  return (
    <SceneContext.Provider value={{ layers, step, fresh: first.current }}>
      <div className="scene" style={{ "--ink": ink } as CSSProperties}>
        {children}
      </div>
    </SceneContext.Provider>
  );
}

/** A full-window page: the slide's background plus its centred stage. */
function Page({ bg, children }: { bg: string; children: ReactNode }) {
  return (
    <motion.div
      className="page"
      style={{ background: bg, boxShadow: `0 0 0 2px ${bg}` }}
      variants={pageVariants}
      initial="ahead"
      animate="here"
      exit="behind"
    >
      {children}
    </motion.div>
  );
}

const side = (s: 1 | -1) => {
  const v = `${s * 100}%`;
  return nav.axis === "x" ? { x: v, y: 0 } : { x: 0, y: v };
};

const pageVariants: Variants = {
  ahead: () => (nav.reduced ? { opacity: 0 } : side(nav.dir)),
  here: () => ({ x: 0, y: 0, opacity: 1, transition: pushTransition() }),
  behind: () =>
    nav.reduced
      ? { opacity: 0, transition: pushTransition() }
      : { ...side(nav.dir > 0 ? -1 : 1), transition: pushTransition() },
};

/** Fit the 1280 × 832 stage inside the window, letterboxed in the slide colour. */
function useStageScale() {
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    const fit = () => setS(Math.min(innerWidth / STAGE.width, innerHeight / STAGE.height));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  return s;
}

/** Hide the cursor after two still seconds so it never sits on a slide on screen share. */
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
