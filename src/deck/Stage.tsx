import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildTransition, entranceLayers, FULL, slideLayers, staticLayers, type View } from "./plan";
import { PlanView } from "./render";
import { slides, STAGE } from "./slides";
import type { SlideData } from "./types";
import type { Nav } from "./useDeck";

/**
 * Fits the 1280 × 832 stage inside its box. `letterbox` lets slide colour
 * fill the whole box (audience); without it the box keeps the slide ratio.
 */
export function Stage({
  children,
  letterbox = false,
  className,
}: {
  children: (view: View) => ReactNode;
  letterbox?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: STAGE.width, h: STAGE.height });
  useLayoutEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = Math.min(size.w / STAGE.width, size.h / STAGE.height) || 1;
  const view = useMemo<View>(() => {
    if (!letterbox) return FULL;
    const w = size.w / scale;
    const h = size.h / scale;
    return { x: -(w - STAGE.width) / 2, y: -(h - STAGE.height) / 2, w: Math.ceil(w) + 1, h: Math.ceil(h) + 1 };
  }, [letterbox, size.w, size.h, scale]);
  return (
    <div ref={box} className={`stage-box ${className ?? ""}`}>
      <div className="stage" style={{ width: STAGE.width, height: STAGE.height, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {children(view)}
      </div>
    </div>
  );
}

/**
 * Draws the current slide. Each move mounts a fresh transition (keyed by the
 * move), whose layers start exactly where the last one ended — so there is
 * never a jump between them.
 */
export function Player({ nav, view, reduced }: { nav: Nav; view: View; reduced: boolean }) {
  const viewKey = `${view.x},${view.y},${view.w},${view.h}`;
  // A resize mid-slide redraws the slide still (it never replays the move).
  const begun = useRef({ nonce: nav.nonce, key: viewKey });
  if (begun.current.nonce !== nav.nonce) begun.current = { nonce: nav.nonce, key: viewKey };
  const [resized, setResized] = useState<{ nonce: number; key: string } | null>(null);
  useEffect(() => {
    if (viewKey !== begun.current.key) setResized({ nonce: begun.current.nonce, key: viewKey });
  }, [viewKey]);
  const settled = resized?.nonce === nav.nonce ? resized.key : null;

  const name = slides[nav.index].name;
  const context = name === "16" || name === "17";
  const layers = useMemo(() => {
    if (context && !(nav.from != null && ["9", "18"].includes(slides[nav.from].name))) return slideLayers(slides[nav.index], view, "context");
    // the deck opening on slide 1: the greeting rises (only the very first draw, never a sync or resize)
    if (nav.from == null && nav.nonce === 0 && !settled && !reduced) return entranceLayers(nav.index, view);
    if (nav.from == null || nav.from === nav.index || settled) return staticLayers(nav.index, view);
    return buildTransition(nav.from, nav.index, reduced, view).layers;
  }, [nav.nonce, settled]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div key={context ? "context" : `${nav.nonce}:${settled ?? ""}`} className="layers" data-focus={context ? (name === "17" ? 4 : nav.step + 1) : nav.from != null && slides[nav.from].name === "17" ? 4 : nav.from != null && slides[nav.from].name === "16" ? 1 : undefined} data-reduced={reduced}>
      {layers.map((l) => (
        <PlanView key={l.id} plan={l} />
      ))}
    </div>
  );
}

/** A still slide (filmstrip, next-slide preview). */
export const Still = memo(function Still({ slide }: { slide: SlideData }) {
  const layers = useMemo(() => slideLayers(slide), [slide]);
  return (
    <Stage>
      {() => (
        <div className="layers" data-focus={slide.name === "17" ? 4 : slide.name === "16" ? 1 : undefined}>
          {layers.map((l) => (
            <PlanView key={l.id} plan={l} />
          ))}
        </div>
      )}
    </Stage>
  );
});
