import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { FNode, Paint, TextStyle } from "./types";
import { styles } from "./slides";
import { DesignSystemPart } from "./DesignSystem";

/**
 * Renders Figma nodes 1:1 on the 1280 × 832 stage. Every layer is absolutely
 * placed with one transform (translate + rotate) so smart-animate can move it
 * without layout.
 */

/** One animation on one element (Web Animations API). */
export type Anim = { kf: Keyframe[]; opt: KeyframeAnimationOptions };

/** A node to draw plus what it does during the current transition. */
export type Plan = {
  id: string;
  node: FNode;
  anims?: Anim[];
  /** NAV only: the section that was lit before, so the lit item can cross-fade */
  navFrom?: string;
  /** text crossfades show the outgoing text on top of the incoming one */
  children?: Plan[];
  z?: number;
};

export const tf = (x: number, y: number, rot = 0, sx = 1, sy = 1, dx = 0, dy = 0) =>
  `translate(${r2(dx)}px, ${r2(dy)}px) translate(${r2(x)}px, ${r2(y)}px) rotate(${r2(rot)}deg) scale(${r2(sx, 4)}, ${r2(sy, 4)})`;
const r2 = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

export const NAV_ITEMS = [
  ["context", 0, 91],
  ["problem space", 121, 158],
  ["research", 309, 101],
  ["pivot", 440, 65],
  ["design", 535, 82],
  ["learnings", 647, 104],
] as const;

function radius(r: FNode["r"]) {
  if (r == null) return undefined;
  return Array.isArray(r) ? r.map((v) => `${v}px`).join(" ") : `${r}px`;
}

function paintLayer(p: Paint, n: FNode) {
  if (p.c) return { image: `linear-gradient(${p.c}, ${p.c})`, size: "auto", pos: "0 0", rep: "no-repeat" };
  if (!p.src) return null;
  const url = `url("${p.src}")`;
  if (p.mode === "CROP" && p.crop) {
    const [a, , tx, , d, ty] = p.crop;
    const w = n.w / a;
    const h = n.h / d;
    return { image: url, size: `${w}px ${h}px`, pos: `${-tx * w}px ${-ty * h}px`, rep: "no-repeat" };
  }
  if (p.mode === "FIT") return { image: url, size: "contain", pos: "center", rep: "no-repeat" };
  if (p.mode === "TILE") return { image: url, size: "auto", pos: "0 0", rep: "repeat" };
  return { image: url, size: "cover", pos: "center", rep: "no-repeat" };
}

/** Figma paints bottom → top; CSS backgrounds top → bottom. */
export function fillStyle(n: FNode): CSSProperties {
  if (!n.f?.length) return {};
  const layers = n.f.map((p) => paintLayer(p, n)).filter(Boolean).reverse() as NonNullable<ReturnType<typeof paintLayer>>[];
  if (layers.length === 1 && n.f.length === 1 && n.f[0].c) return { backgroundColor: n.f[0].c };
  return {
    backgroundImage: layers.map((l) => l.image).join(", "),
    backgroundSize: layers.map((l) => l.size).join(", "),
    backgroundPosition: layers.map((l) => l.pos).join(", "),
    backgroundRepeat: layers.map((l) => l.rep).join(", "),
  };
}

export function boxStyle(n: FNode): CSSProperties {
  const s: CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    width: n.w,
    height: n.h,
    transform: tf(n.x, n.y, n.rot ?? 0, n.sc ?? 1, n.sc ?? 1),
    transformOrigin: "0 0",
  };
  if (n.o != null) s.opacity = n.o;
  if (n.bm) s.mixBlendMode = n.bm as CSSProperties["mixBlendMode"];
  if (n.r != null) s.borderRadius = radius(n.r);
  if (n.clip) s.overflow = "hidden";
  if (n.sh) s.boxShadow = n.sh;
  if (n.whiteToAlpha) s.filter = "url(#paper-to-alpha)";
  if (n.blur) s.filter = `blur(${n.blur}px)`;
  if (n.filter) s.filter = n.filter;
  if (n.bblur) s.backdropFilter = `blur(${n.bblur}px)`;
  if (n.t === "ELL") s.borderRadius = "50%";
  if (n.t !== "TEX") Object.assign(s, fillStyle(n));
  return s;
}

function textCss(st: TextStyle): CSSProperties {
  return {
    fontFamily: st.f === "b" ? "var(--font-display)" : "var(--font-ui)",
    fontSize: st.sz,
    fontWeight: st.w,
    lineHeight: st.lh == null ? "normal" : `${st.lh}px`,
    // SF Pro Text Medium runs ~1 % wider than Figma's SF Pro Medium; this keeps hugged rows (Role / Team) spaced as in Figma
    letterSpacing: st.ls ?? (st.f === "sf" && st.w >= 500 ? "-0.006em" : undefined),
    color: st.c,
    textDecoration: st.u ? "underline" : undefined,
    textUnderlineOffset: st.u ? "0.12em" : undefined,
    textDecorationThickness: st.u ? "0.06em" : undefined,
  };
}

/** Text: paragraphs by \n, styled runs by Figma segments, lists with markers. */
function TextBody({ n }: { n: FNode }) {
  const text = n.tx ?? "";
  const segs = n.sg ?? [];
  const paras: { from: number; to: number }[] = [];
  let at = 0;
  for (const line of text.split("\n")) {
    paras.push({ from: at, to: at + line.length });
    at += line.length + 1;
  }
  const styleAt = (i: number) => styles[(segs.find(([a, b]) => i >= a && i < b) ?? segs[segs.length - 1])[2]];
  let ordinal = (n.start ?? 1) - 1;
  const justify = n.va === "C" ? "center" : n.va === "B" ? "flex-end" : "flex-start";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: justify,
        height: "100%",
        textAlign: n.ha === "R" ? "right" : n.ha === "C" ? "center" : n.ha === "J" ? "justify" : "left",
        whiteSpace: n.ar === "W" ? "pre" : "pre-wrap",
        overflowWrap: "break-word",
      }}
    >
      {paras.map((p, pi) => {
        const base = styleAt(p.from < p.to ? p.from : Math.max(0, p.from - 1));
        const runs: ReactNode[] = [];
        let i = p.from;
        while (i < p.to) {
          const seg = segs.find(([a, b]) => i >= a && i < b);
          const end = Math.min(p.to, seg ? seg[1] : p.to);
          const st = styles[seg ? seg[2] : segs[0][2]];
          const chunk = text.slice(i, end);
          runs.push(
            st.href ? (
              <a
                key={i}
                href={st.href}
                target="_blank"
                rel="noreferrer"
                style={{ ...textCss(st), pointerEvents: "auto" }}
                data-link
                onClick={(e) => {
                  // open inside the deck (full screen), not in a new tab
                  e.preventDefault();
                  e.stopPropagation();
                  window.dispatchEvent(new CustomEvent("deck:link", { detail: st.href }));
                }}
              >
                {chunk}
              </a>
            ) : (
              <span key={i} style={textCss(st)}>
                {chunk}
              </span>
            ),
          );
          i = end;
        }
        const list = base.li;
        if (list && p.to > p.from) ordinal += 1;
        return (
          <div
            key={pi}
            style={{
              ...textCss(base),
              position: "relative",
              paddingLeft: list ? "1.3em" : undefined,
              marginTop: pi > 0 && n.ps ? n.ps : undefined,
            }}
          >
            {list && p.to > p.from && (
              <span style={{ position: "absolute", left: list === "ORDERED" ? 0 : "0.35em", top: 0 }}>
                {list === "ORDERED" ? `${ordinal}.` : "•"}
              </span>
            )}
            {runs.length ? runs : " "}
          </div>
        );
      })}
    </div>
  );
}

function Icon({ name }: { name: string }) {
  const d = name === "fail27" ? "M3.5 9.5L12.5 18.5M12.5 9.5L3.5 18.5" : "M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5";
  return (
    <svg width="100%" height="100%" viewBox={name === "fail27" ? "0 0 16 27" : "0 0 16 16"} aria-label="failed" role="img">
      <path d={d} stroke="#D93A3A" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * An image slot (layer type PH): a dashed tile saying what goes there.
 * `icon: "text"` marks a slot for words still to be written.
 */
function Placeholder({ n }: { n: FNode }) {
  const small = n.w < 120;
  return (
    <div className="placeholder" data-small={small || undefined} style={{ borderRadius: radius(n.r) }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {n.icon === "text" ? (
          <path d="M4 7h16M4 12h16M4 17h10" />
        ) : (
          <>
            <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
            <circle cx="9" cy="10" r="1.75" />
            <path d="M20.5 16l-5-5L5 19.5" />
          </>
        )}
      </svg>
      {!small && n.tx && <span>{n.tx}</span>}
    </div>
  );
}

/** Section nav: lit item 100 % Medium, the rest 50 % Regular (Figma component 1885:779). */
function Nav({ plan }: { plan: Plan }) {
  const lit = plan.node.active;
  const from = plan.navFrom ?? lit;
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (from === lit || !ref.current) return;
    const items = ref.current.querySelectorAll<HTMLElement>("[data-item]");
    const anims = [...items].map((el) => {
      const was = el.dataset.item === from;
      const is = el.dataset.item === lit;
      if (was === is) return null;
      return el.animate(
        [
          { opacity: was ? 1 : 0.5, fontWeight: was ? 510 : 400 },
          { opacity: is ? 1 : 0.5, fontWeight: is ? 510 : 400 },
        ],
        { duration: 450, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)", fill: "both" },
      );
    });
    return () => anims.forEach((a) => a?.cancel());
  }, [from, lit]);
  return (
    <div ref={ref}>
      {(plan.node.items ?? NAV_ITEMS).map(([label, x, w]) => (
        <div
          key={label}
          data-item={label}
          data-nav={label}
          data-lit={label === lit || undefined}
          role="button"
          aria-label={`Go to ${label}`}
          style={{
            position: "absolute",
            left: x,
            top: 0,
            width: w,
            height: 36,
            padding: plan.node.k === "Section navigation" ? 0 : "4px 9px",
            font: `${label === lit ? 510 : 400} ${plan.node.k === "Section navigation" ? "16px/24px" : "20px/28px"} var(--font-ui)`,
            color: plan.node.color ?? "#1b1b1b",
            opacity: label === lit ? 1 : 0.5,
            whiteSpace: "pre",
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

function strokeOverlay(n: FNode) {
  if (!n.st) return null;
  const { c, w, a, dash } = n.st;
  if (dash?.length && typeof w === "number") {
    // a dashed stroke (Figma dash pattern): SVG, since CSS dashes can't set their length
    const r = typeof n.r === "number" ? n.r : 0;
    const inset = a === "I" ? w / 2 : a === "O" ? -w / 2 : 0;
    return (
      <svg aria-hidden width={n.w} height={n.h} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <rect x={inset} y={inset} width={n.w - 2 * inset} height={n.h - 2 * inset} rx={Math.max(0, r - inset)} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash.join(" ")} />
      </svg>
    );
  }
  const ws = Array.isArray(w) ? w : [w, w, w, w];
  const out = a === "O" ? Math.max(...ws) : a === "C" ? Math.max(...ws) / 2 : 0;
  const rr = n.t === "ELL" ? "50%" : n.r != null ? (Array.isArray(n.r) ? n.r.map((v) => `${v + out}px`).join(" ") : `${n.r + out}px`) : undefined;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: -out,
        borderStyle: "solid",
        borderColor: c,
        borderWidth: ws.map((v) => `${v}px`).join(" "),
        borderRadius: rr,
        pointerEvents: "none",
      }}
    />
  );
}

/** Runs a plan node's animations as soon as it mounts (before first paint). */
function useAnims(ref: React.RefObject<HTMLElement | null>, anims?: Anim[]) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !anims?.length) return;
    const running = anims.map((a) => el.animate(a.kf, { fill: "both", ...a.opt }));
    return () => running.forEach((r) => r.cancel());
  }, [ref, anims]);
}

export function PlanView({ plan }: { plan: Plan }) {
  const ref = useRef<HTMLDivElement>(null);
  useAnims(ref, plan.anims);
  const n = plan.node;
  const style = boxStyle(n);
  if (plan.z != null) style.zIndex = plan.z;
  let inner: ReactNode = null;
  if (n.t === "TEX") inner = <TextBody n={n} />;
  else if (n.t === "NAV") inner = <Nav plan={plan} />;
  else if (n.t === "ICON") inner = <Icon name={n.icon ?? "fail16"} />;
  else if (n.t === "PH") inner = <Placeholder n={n} />;
  else if (n.t === "DS") inner = <DesignSystemPart name={n.ds ?? ""} />;
  else if (n.t === "IMG")
    inner = (
      <img
        src={n.src}
        alt=""
        draggable={false}
        style={{ display: "block", width: "100%", height: "100%", borderRadius: radius(n.r) }}
      />
    );
  else if (n.t === "HLN")
    // a dotted leader: round dots `dash` wide, three dashes apart (matches the leaders in the screenshot on 39)
    inner = (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `radial-gradient(circle, ${n.color} 0 ${(n.dash ?? 1) / 2}px, transparent ${(n.dash ?? 1) / 2 + 0.5}px) 0 50% / ${3 * (n.dash ?? 1)}px 100% repeat-x`,
        }}
      />
    );
  else if (n.t === "VLN")
    inner = (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `repeating-linear-gradient(to bottom, ${n.color} 0 ${n.dash}px, transparent ${n.dash}px ${2 * (n.dash ?? 1)}px)`,
        }}
      />
    );
  return (
    <div ref={ref} style={style} data-layer={n.k}>
      {inner}
      {plan.children?.map((c) => <PlanView key={c.id} plan={c} />)}
      {strokeOverlay(n)}
    </div>
  );
}

/** A plan where nothing moves: the slide as Figma shows it. */
export function staticPlan(n: FNode, id = "r"): Plan {
  return { id, node: n, children: n.c?.map((c, i) => staticPlan(c, `${id}/${i}`)) };
}
