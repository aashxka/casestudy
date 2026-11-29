import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useContext,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { nav, riseVariants, type RiseCustom } from "../system/motion";
import type { TypeToken } from "../system/tokens";

/**
 * A scene is everything between two cuts. Consecutive slides that share a
 * `scene` key reuse the same mounted scene, so nothing re-enters: elements
 * that persist glide to their new values (smart animate).
 */
export type SceneCtx = { layers: Set<number>; step: number; fresh: boolean };
export const SceneContext = createContext<SceneCtx>({ layers: new Set([0]), step: 0, fresh: false });
export const useScene = () => useContext(SceneContext);

/** Shared logic for anything that enters and leaves. */
function useRise(layer: number, item: number, at: number, show: boolean, masked: boolean) {
  const ctx = useContext(SceneContext);
  ctx.layers.add(layer);

  const visible = show && ctx.step >= at;
  const prev = useRef(visible);
  const everShown = useRef(visible);
  const byStep = useRef(false);
  // Mounted in the same render as a page that is being pushed in?
  const push = useRef(ctx.fresh && nav.cut).current;
  if (visible !== prev.current) {
    if (visible) {
      byStep.current = true;
      everShown.current = true;
    }
    prev.current = visible;
  }

  const custom: RiseCustom = {
    layer,
    layers: ctx.layers,
    item,
    build: visible && byStep.current,
    unbuild: !visible && everShown.current,
    masked,
    push: push && !byStep.current,
  };
  return {
    variants: riseVariants,
    custom,
    initial: "hidden",
    animate: visible ? "shown" : everShown.current ? "gone" : "hidden",
    exit: "gone",
  } as const;
}

type RiseProps = {
  /** 0 headline · 1 supporting text · 2 media / cards / rail · 3 footer & meta */
  layer?: number;
  /** Position inside the layer: items of one layer stagger by `staggerItem`. */
  item?: number;
  /** Build step that reveals it (0 = with the slide). */
  at?: number;
  /** Extra visibility switch for kept scenes (e.g. shown on one slide only). */
  show?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/** A block that enters ahead of the viewer and leaves behind them. */
export function Rise({ layer = 0, item = 0, at = 0, show = true, className, style, children }: RiseProps) {
  const rise = useRise(layer, item, at, show, false);
  return (
    <motion.div className={className} style={style} {...rise}>
      {children}
    </motion.div>
  );
}

type LinesProps = {
  /** Authored line breaks. Display and title text never wrap on their own. */
  lines: string[];
  token: TypeToken;
  layer?: number;
  /** "stagger": lines are items of one layer. "layers": each line is its own layer. */
  split?: "stagger" | "layers";
  at?: number;
  show?: boolean;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
};

/** Headline text: on the intro every line slides up inside its own mask. */
export function Lines({
  lines,
  token,
  layer = 0,
  split = "stagger",
  at = 0,
  show = true,
  as: Tag = "h2",
  className = "",
  style,
}: LinesProps) {
  return (
    <Tag className={`t-${token} lines ${className}`} style={style}>
      {lines.map((line, i) => (
        <Line
          key={i}
          text={line}
          layer={split === "layers" ? layer + i : layer}
          item={split === "layers" ? 0 : i}
          at={at}
          show={show}
        />
      ))}
    </Tag>
  );
}

function Line(p: { text: string; layer: number; item: number; at: number; show: boolean }) {
  const rise = useRise(p.layer, p.item, p.at, p.show, true);
  return (
    <span className="line-mask">
      <motion.span className="line" {...rise}>
        {p.text}
      </motion.span>
    </span>
  );
}

/**
 * Swap content in place inside a kept scene: the old version leaves and the
 * new one arrives in the same grid cell, so nothing reflows.
 */
export function Swap({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={`swap ${className ?? ""}`}>
      <AnimatePresence initial={true} propagate>
        <motion.div key={id} className="swap-cell">
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
