import { staticPlan, tf, type Anim, type Plan } from "./render";
import { DIVIDERS, kindOf, slides, STAGE, type Kind } from "./slides";
import type { FNode, SlideData } from "./types";
import { MOTION as M } from "./motion";

/**
 * Builds what the stage draws while it moves from slide A to slide B.
 *
 * Layers are matched like Figma's Smart Animate: by name (and position among
 * same-named siblings), then by content. What is identical on both slides
 * STAYS PUT. What changed position morphs. What is new moves in, what is gone
 * moves out — pushed with the page, never just blinking away.
 */

type V2 = { x: number; y: number };
type Ctx = {
  mode: "push" | "smart";
  dir: 1 | -1;
  axis: "x" | "y";
  dist: number;
  intro: boolean;
  walk: boolean;
  collage: boolean;
  enterCount: number;
  end: number;
};

/* ── Matching ─────────────────────────────────────────────────────────── */

const strip = (n: FNode): unknown => {
  const { k: _k, c, ...rest } = n;
  return { ...rest, c: c?.map(strip) };
};
const same = (a: FNode, b: FNode) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));

function sig(n: FNode): string {
  return `${n.t}:${n.tx ?? ""}${n.src ?? ""}${n.f?.map((p) => p.src ?? "").join("") ?? ""}${n.icon ?? ""}[${n.c?.map(sig).join("|") ?? ""}]`;
}
const hasContent = (s: string) => /[A-Za-z0-9/]/.test(s.replace(/^[A-Z]{3}:|\[|\]|\||[A-Z]{3}:/g, ""));

const CONTAINER = new Set(["FRA", "GRO", "INS"]);

/** Content changed so much that it is a different element (not a morph). */
function replaced(a: FNode, b: FNode) {
  const ta = CONTAINER.has(a.t) ? "C" : a.t;
  const tb = CONTAINER.has(b.t) ? "C" : b.t;
  if (ta !== tb) return true;
  if (a.t === "TEX") return a.tx !== b.tx || JSON.stringify(a.sg) !== JSON.stringify(b.sg);
  if (a.t === "IMG") return a.src !== b.src;
  if (a.t === "ICON") return a.icon !== b.icon;
  const srcA = a.f?.map((p) => p.src ?? "").join("");
  const srcB = b.f?.map((p) => p.src ?? "").join("");
  return srcA !== srcB;
}

type Pair = { a?: FNode; b?: FNode };

function match(aKids: FNode[] = [], bKids: FNode[] = [], smart: boolean): Pair[] {
  const pairOfB = new Map<FNode, FNode>();
  const usedA = new Set<FNode>();
  // 1 · identical content, unique on both sides (handles renamed layers)
  const sa = new Map<string, FNode[]>();
  const sb = new Map<string, FNode[]>();
  aKids.forEach((n) => sa.set(sig(n), [...(sa.get(sig(n)) ?? []), n]));
  bKids.forEach((n) => sb.set(sig(n), [...(sb.get(sig(n)) ?? []), n]));
  for (const [s, list] of sb) {
    const other = sa.get(s);
    if (list.length === 1 && other?.length === 1 && hasContent(s)) {
      pairOfB.set(list[0], other[0]);
      usedA.add(other[0]);
    }
  }
  // 2 · Figma's rule: same name, same position among same-named siblings
  const byName = new Map<string, FNode[]>();
  aKids.filter((n) => !usedA.has(n)).forEach((n) => byName.set(n.k, [...(byName.get(n.k) ?? []), n]));
  for (const b of bKids) {
    if (pairOfB.has(b)) continue;
    const q = byName.get(b.k);
    const a = q?.shift();
    if (a) {
      pairOfB.set(b, a);
      usedA.add(a);
    }
  }
  // 3 · smart animate: one leftover container each side, overlapping → same element, renamed
  if (smart) {
    const la = aKids.filter((n) => !usedA.has(n) && CONTAINER.has(n.t));
    const lb = bKids.filter((n) => !pairOfB.has(n) && CONTAINER.has(n.t));
    if (la.length === 1 && lb.length === 1) {
      const [a, b] = [la[0], lb[0]];
      const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      if (overlap) {
        pairOfB.set(b, a);
        usedA.add(a);
      }
    }
  }
  // Render order: B's order, with A-only layers kept where they were.
  const out: Pair[] = [];
  let ai = 0;
  for (const b of bKids) {
    const a = pairOfB.get(b);
    if (a) {
      const idx = aKids.indexOf(a);
      for (; ai < idx; ai++) if (!usedA.has(aKids[ai])) out.push({ a: aKids[ai] });
      ai = Math.max(ai, idx + 1);
    }
    out.push({ a, b });
  }
  for (; ai < aKids.length; ai++) if (!usedA.has(aKids[ai])) out.push({ a: aKids[ai] });
  return out;
}

/* ── Animation pieces ─────────────────────────────────────────────────── */

const track = (ctx: Ctx, opt: KeyframeAnimationOptions) => {
  ctx.end = Math.max(ctx.end, Number(opt.delay ?? 0) + Number(opt.duration ?? 0));
  return opt;
};

const pushOpt = (ctx: Ctx, extra = 0, delay = 0): KeyframeAnimationOptions =>
  track(ctx, { duration: M.push.duration + extra, easing: M.push.ease, delay });

/** Geometry + paint morph from a to b (b is what is rendered). */
function morphAnims(a: FNode, b: FNode, ctx: Ctx, aAbs: V2 = { x: 0, y: 0 }, bAbs: V2 = { x: 0, y: 0 }, opa = 1, opb = 1): Anim[] {
  // timing is only counted for an animation that actually runs (so an unchanged row doesn't hold up the auto-advance)
  const opt = () => (ctx.mode === "push" ? pushOpt(ctx) : track(ctx, M.morph()));
  const kf: Keyframe[] = [{}, {}];
  const ax = a.x + aAbs.x - bAbs.x;
  const ay = a.y + aAbs.y - bAbs.y;
  if (ax !== b.x || ay !== b.y || (a.rot ?? 0) !== (b.rot ?? 0)) {
    kf[0].transform = tf(ax, ay, a.rot ?? 0);
    kf[1].transform = tf(b.x, b.y, b.rot ?? 0);
  }
  if (a.w !== b.w) [kf[0].width, kf[1].width] = [`${a.w}px`, `${b.w}px`];
  if (a.h !== b.h) [kf[0].height, kf[1].height] = [`${a.h}px`, `${b.h}px`];
  const ca = a.f?.length === 1 ? a.f[0].c : undefined;
  const cb = b.f?.length === 1 ? b.f[0].c : undefined;
  if (ca && cb && ca !== cb) [kf[0].backgroundColor, kf[1].backgroundColor] = [ca, cb];
  if (typeof a.r === "number" && typeof b.r === "number" && a.r !== b.r)
    [kf[0].borderRadius, kf[1].borderRadius] = [`${a.r}px`, `${b.r}px`];
  const anims: Anim[] = [];
  if (Object.keys(kf[1]).length) anims.push({ kf, opt: opt() });
  const oa = (a.o ?? 1) * opa;
  const ob = (b.o ?? 1) * opb;
  if (oa !== ob) anims.push({ kf: [{ opacity: oa }, { opacity: ob }], opt: track(ctx, { duration: 400, easing: "ease" }) });
  return anims;
}

/** Push: travel one page along the axis. side +1 = arriving, −1 = leaving. */
function pushAnim(n: FNode, ctx: Ctx, side: 1 | -1, trail = 0, rank = 0): Anim {
  const d = (ctx.dist + trail) * ctx.dir;
  const off = side > 0 ? d : -d;
  const base = tf(n.x, n.y, n.rot ?? 0);
  const moved = ctx.axis === "x" ? tf(n.x, n.y, n.rot ?? 0, 1, 1, off, 0) : tf(n.x, n.y, n.rot ?? 0, 1, 1, 0, off);
  const extra = trail ? 150 + rank * 50 : 0;
  return { kf: side > 0 ? [{ transform: moved }, { transform: base }] : [{ transform: base }, { transform: moved }], opt: pushOpt(ctx, extra) };
}

function exitPlan(a: FNode, id: string, ctx: Ctx): Plan {
  const p = staticPlan(a, id);
  if (ctx.mode === "push") {
    p.anims = [pushAnim(a, ctx, -1)];
  } else if (ctx.walk && /^(Standing|Sitting)/.test(a.k)) {
    // the live-deck walk-off: a participant steps out to the left as they fade
    const step = 36 * ctx.dir;
    p.anims = [
      {
        kf: [{ transform: tf(a.x, a.y, a.rot ?? 0), opacity: a.o ?? 1 }, { transform: tf(a.x, a.y, a.rot ?? 0, 1, 1, -step), opacity: 0 }],
        opt: track(ctx, M.walk),
      },
    ];
  } else {
    p.anims = [{ kf: [{ opacity: a.o ?? 1 }, { opacity: 0 }], opt: track(ctx, M.fadeOut) }];
  }
  return p;
}

function enterPlan(b: FNode, id: string, ctx: Ctx): Plan {
  const p = staticPlan(b, id);
  if (ctx.mode === "push") {
    p.anims = [pushAnim(b, ctx, 1)];
    return p;
  }
  const o = b.o ?? 1;
  if (ctx.walk && /^(Standing|Sitting)/.test(b.k)) {
    const step = 36 * ctx.dir;
    p.anims = [{ kf: [{ transform: tf(b.x, b.y, b.rot ?? 0, 1, 1, -step), opacity: 0 }, { transform: tf(b.x, b.y, b.rot ?? 0), opacity: o }], opt: track(ctx, M.walk) }];
    return p;
  }
  if (!ctx.collage) {
    // a new layer inside a kept scene appears where it lives — it never slides over its neighbours
    const t = tf(b.x, b.y, b.rot ?? 0);
    p.anims = [
      {
        kf: ctx.intro
          ? [{ opacity: 0 }, { opacity: o }]
          : [{ opacity: 0, transform: tf(b.x + b.w * 0.015, b.y + b.h * 0.015, b.rot ?? 0, 0.97, 0.97) }, { opacity: o, transform: t }],
        opt: track(ctx, M.fadeIn),
      },
    ];
    return p;
  }
  // the collage (live deck, slide 23): logos and the playground card drift in from the right, staggered
  const i = ctx.enterCount++;
  const drift = (M.drift.collage + i * 12) * ctx.dir;
  p.anims = [
    {
      kf: [{ transform: tf(b.x, b.y, b.rot ?? 0, 1, 1, drift), opacity: 0 }, { transform: tf(b.x, b.y, b.rot ?? 0), opacity: o }],
      opt: track(ctx, { ...M.enter, delay: M.enterDelay + i * M.stagger }),
    },
  ];
  return p;
}

/** Smart animate swap: old and new share one path; old fades first so text never doubles up. */
function swapPlans(a: FNode, b: FNode, id: string, ctx: Ctx, aAbs?: V2, bAbs?: V2, opa = 1, opb = 1): Plan[] {
  const ax = a.x + (aAbs?.x ?? 0) - (bAbs?.x ?? 0);
  const ay = a.y + (aAbs?.y ?? 0) - (bAbs?.y ?? 0);
  const text = a.t === "TEX" || b.t === "TEX";
  const geo = ax !== b.x || ay !== b.y || (!text && (a.w !== b.w || a.h !== b.h)) || (a.rot ?? 0) !== (b.rot ?? 0);
  const morph = track(ctx, M.morph());
  const old = staticPlan({ ...a, x: ax, y: ay }, `${id}~a`);
  const neu = staticPlan(b, `${id}~b`);
  old.anims = [{ kf: [{ opacity: (a.o ?? 1) * opa }, { opacity: 0 }], opt: track(ctx, M.fadeOut) }];
  neu.anims = [{ kf: [{ opacity: 0 }, { opacity: (b.o ?? 1) * opb }], opt: track(ctx, M.fadeIn) }];
  if (geo) {
    // text never stretches: it only travels. Shapes and images scale into each other.
    const [sx, sy] = text ? [1, 1] : [b.w / a.w, b.h / a.h];
    old.anims.push({ kf: [{ transform: tf(ax, ay, a.rot ?? 0) }, { transform: tf(b.x, b.y, b.rot ?? 0, sx, sy) }], opt: morph });
    neu.anims.push({ kf: [{ transform: tf(ax, ay, a.rot ?? 0, 1 / sx, 1 / sy) }, { transform: tf(b.x, b.y, b.rot ?? 0) }], opt: morph });
  }
  return [old, neu];
}

/* ── Building ─────────────────────────────────────────────────────────── */

type Candidate = { node: FNode; abs: V2; op: number; side: "a" | "b"; owner: Plan; depth: number; parent?: Candidate };

function collect(n: FNode, abs: V2, op: number, side: "a" | "b", owner: Plan, depth: number, out: Candidate[], parent?: Candidate) {
  const c: Candidate = { node: n, abs, op, side, owner, depth, parent };
  out.push(c);
  n.c?.forEach((k) => collect(k, { x: abs.x + n.x, y: abs.y + n.y }, op * (n.o ?? 1), side, owner, depth + 1, out, c));
}

function planChildren(aKids: FNode[] | undefined, bKids: FNode[] | undefined, id: string, ctx: Ctx, cands?: Candidate[], aAbs: V2 = { x: 0, y: 0 }, bAbs: V2 = { x: 0, y: 0 }): Plan[] {
  const out: Plan[] = [];
  match(aKids, bKids, ctx.mode === "smart").forEach(({ a, b }, i) => {
    const pid = `${id}/${i}:${(b ?? a)!.k}`;
    if (a && b) {
      if (same(a, b)) return void out.push(staticPlan(b, pid));
      if (replaced(a, b)) {
        if (ctx.mode === "smart") return void out.push(...swapPlans(a, b, pid, ctx));
        out.push(exitPlan(a, `${pid}~a`, ctx), enterPlan(b, `${pid}~b`, ctx));
        return;
      }
      const p: Plan = { id: pid, node: b, anims: morphAnims(a, b, ctx), navFrom: a.t === "NAV" ? a.active : undefined };
      p.children = planChildren(a.c, b.c, pid, ctx, cands, { x: aAbs.x + a.x, y: aAbs.y + a.y }, { x: bAbs.x + b.x, y: bAbs.y + b.y });
      return void out.push(p);
    }
    const p = a ? exitPlan(a, pid, ctx) : enterPlan(b!, pid, ctx);
    if (cands) collect((a ?? b)!, a ? aAbs : bAbs, 1, a ? "a" : "b", p, 0, cands);
    out.push(p);
  });
  return out;
}

/**
 * Smart animate across parents: a layer that moved into a different group on
 * the next slide (e.g. 82 → 83 "Left column") flies between the two places
 * instead of fading out and in.
 */
function crossMatch(cands: Candidate[], ctx: Ctx): Plan[] {
  const flying: Plan[] = [];
  const free = (c: Candidate, taken: Set<FNode>) => {
    for (let p: Candidate | undefined = c; p; p = p.parent) if (taken.has(p.node)) return false;
    return true;
  };
  const taken = new Set<FNode>();
  const sorted = [...cands].sort((x, y) => x.depth - y.depth);
  for (const c of sorted) {
    if (c.side !== "a" || !free(c, taken)) continue;
    const as = sorted.filter((o) => o.side === "a" && o.node.k === c.node.k && free(o, taken));
    const bs = sorted.filter((o) => o.side === "b" && o.node.k === c.node.k && free(o, taken));
    if (as.length !== 1 || bs.length !== 1) continue;
    const b = bs[0];
    const [na, nb] = [c.node, b.node];
    if (CONTAINER.has(na.t) !== CONTAINER.has(nb.t)) continue;
    taken.add(na);
    taken.add(nb);
    const id = `fly:${nb.k}`;
    const abB = { x: b.abs.x, y: b.abs.y };
    const placed = { ...nb, x: nb.x + abB.x, y: nb.y + abB.y };
    const opa = c.op;
    const opb = b.op;
    if (replaced(na, nb)) {
      flying.push(...swapPlans(na, placed, id, ctx, c.abs, { x: 0, y: 0 }, opa, opb));
    } else {
      const p: Plan = { id, node: { ...placed, o: (nb.o ?? 1) * opb } };
      p.anims = morphAnims(na, placed, ctx, c.abs, { x: 0, y: 0 }, opa, opb);
      p.children = planChildren(na.c, nb.c, id, ctx);
      flying.push(p);
    }
  }
  // hide the flown layers inside the groups that were fading / arriving
  const hideIn = (p: Plan) => {
    p.children = p.children?.filter((k) => !taken.has(k.node)).map((k) => (hideIn(k), k));
  };
  const owners = new Set(cands.map((c) => c.owner));
  owners.forEach((o) => {
    if (taken.has(o.node)) {
      o.node = { ...o.node, o: 0 };
      o.children = [];
      o.anims = undefined;
    } else hideIn(o);
  });
  return flying;
}

/** The part of the window the stage covers, in stage px (letterbox included). */
export type View = { x: number; y: number; w: number; h: number };
export const FULL: View = { x: 0, y: 0, w: STAGE.width, h: STAGE.height };

/**
 * A page = the slide colour across the whole window + its content clipped to
 * the 1280 × 832 stage. Pushing a page moves both, so the letterbox travels too.
 */
const page = (bg: string, kids: Plan[], id: string, view: View): Plan => ({
  id,
  node: { k: id, t: "FRA", x: view.x, y: view.y, w: view.w, h: view.h, f: [{ c: bg }] },
  children: [{ id: `${id}/clip`, node: { k: "clip", t: "FRA", x: -view.x, y: -view.y, w: STAGE.width, h: STAGE.height, clip: 1 }, children: kids }],
});

export type Built = { layers: Plan[]; duration: number };

export function staticLayers(i: number, view: View = FULL): Plan[] {
  return slideLayers(slides[i], view, `page${i}`);
}

/** Any slide (also hidden ones) as it stands, nothing moving. */
export function slideLayers(s: SlideData, view: View = FULL, id = `page-${s.name}`): Plan[] {
  return [page(s.bg, s.root.c?.map((c, k) => staticPlan(c, `${id}/${k}`)) ?? [], id, view)];
}

/** Rank entering layers top → bottom; deeper ones trail their page a little. */
function trail(plans: Plan[], ctx: Ctx) {
  const movers: Plan[] = [];
  for (const p of plans) {
    if (!p.anims?.length || p.node.t === "NAV") continue;
    if (p.node.t === "GRO" && p.children?.length) {
      p.anims = undefined;
      p.children.forEach((k) => movers.push(k));
    } else movers.push(p);
  }
  const ys = [...new Set(movers.map((m) => Math.round(m.node.y / 40)))].sort((a, b) => a - b);
  for (const m of movers) {
    const rank = Math.min(5, ys.indexOf(Math.round(m.node.y / 40)));
    m.anims = [pushAnim(m.node, ctx, 1, M.trail.base + rank * M.trail.step, rank)];
  }
}

function referenceTransition(from: number, to: number, reduced: boolean, view: View = FULL): Built {
  const A = slides[from];
  const B = slides[to];
  const dir: 1 | -1 = to > from ? 1 : -1;
  const adjacent = Math.abs(to - from) === 1;
  const kind: Kind = kindOf(dir > 0 ? to : from);

  if (reduced || !adjacent) {
    const under = staticLayers(from, view);
    const over = staticLayers(to, view);
    over[0].anims = [{ kf: [{ opacity: 0 }, { opacity: 1 }], opt: { duration: adjacent ? 300 : 220, easing: "ease" } }];
    return { layers: [...under, ...over], duration: 300 };
  }

  if (kind.type === "expand") {
    // 14 → 7: the case study grows out of its card, from 0.9× — never from nothing
    const card = findTop(slides[dir > 0 ? from : to].root, kind.from);
    const ox = card ? card.x + card.w / 2 : 640;
    const oy = card ? card.y + 155 : 416;
    const s = M.expand.scale;
    const small = tf(ox + s * (view.x - ox), oy + s * (view.y - oy), 0, s, s);
    const full = tf(view.x, view.y, 0, 1, 1);
    if (dir > 0) {
      const under = staticLayers(from, view);
      const over = staticLayers(to, view);
      over[0].node = { ...over[0].node, clip: 1 };
      over[0].anims = [
        { kf: [{ transform: small, borderRadius: "24px" }, { transform: full, borderRadius: "0px" }], opt: M.expand.grow },
        { kf: [{ opacity: 0 }, { opacity: 1 }], opt: M.expand.fade },
      ];
      return { layers: [...under, ...over], duration: Number(M.expand.grow.duration) };
    }
    const under = staticLayers(to, view);
    const over = staticLayers(from, view);
    over[0].node = { ...over[0].node, clip: 1 };
    over[0].anims = [
      { kf: [{ transform: full, borderRadius: "0px" }, { transform: small, borderRadius: "24px" }], opt: M.expand.shrink },
      { kf: [{ opacity: 1 }, { opacity: 0 }], opt: M.expand.shrinkFade },
    ];
    return { layers: [...under, ...over], duration: Number(M.expand.shrink.duration) };
  }

  const ctx: Ctx = {
    mode: kind.type === "push" ? "push" : "smart",
    dir,
    axis: kind.type === "push" ? kind.axis : "x",
    dist: kind.type === "push" && kind.axis === "y" ? view.h : view.w,
    intro: kind.type === "smart" && !!kind.intro,
    walk: kind.type === "smart" && !!kind.walk,
    collage: kind.type === "smart" && !!kind.collage,
    enterCount: 0,
    end: 0,
  };
  const chapterCase = !(kind.type === "push" && kind.axis === "y");

  if (ctx.mode === "push" && A.bg !== B.bg) {
    // Different colour: the whole page pushes, joined to the next one.
    // Only what is identical on both (the nav) stays where it is.
    const stay: Plan[] = [];
    const aRide: Plan[] = [];
    const bRide: Plan[] = [];
    match(A.root.c, B.root.c, false).forEach(({ a, b }, i) => {
      const id = `t/${i}`;
      if (a && b && same(a, b)) stay.push(staticPlan(b, id));
      else if (a && b && a.t === "NAV" && b.t === "NAV") stay.push({ id, node: b, navFrom: a.active });
      else {
        if (a) aRide.push(staticPlan(a, `${id}~a`));
        if (b) bRide.push(staticPlan(b, `${id}~b`));
      }
    });
    const pa = page(A.bg, aRide, `page${from}`, view);
    const pb = page(B.bg, bRide, `page${to}`, view);
    pa.anims = [pushAnim(pa.node, ctx, -1)];
    pb.anims = [pushAnim(pb.node, ctx, 1)];
    if (kind.type === "push" && kind.lateCards && dir > 0) {
      // 13 → 14: the page lands first, then — after a beat — only the cards rise
      const cards = bRide.find((p) => p.node.k === "Cards");
      if (cards) {
        const base = tf(cards.node.x, cards.node.y);
        cards.anims = [
          {
            kf: [{ transform: tf(cards.node.x, cards.node.y, 0, 1, 1, 0, STAGE.height) }, { transform: base }],
            opt: track(ctx, { ...M.lateCards, delay: M.push.duration + M.lateCards.pause }),
          },
        ];
      }
    } else if (chapterCase && dir > 0) {
      const tmp = { ...ctx, dist: 0 };
      trail(bRide, tmp);
    }
    return { layers: [pa, pb, ...stay], duration: Math.max(ctx.end, M.push.duration) };
  }

  const cands: Candidate[] | undefined = ctx.mode === "smart" ? [] : undefined;
  const kids = planChildren(A.root.c, B.root.c, "r", ctx, cands);
  const flying = cands ? crossMatch(cands, ctx) : [];
  if (ctx.mode === "push" && chapterCase && dir > 0) {
    trail(kids.filter((p) => isEntering(p, ctx)), ctx);
  }
  const layers = [page(B.bg, [...kids, ...flying], `stage${to}`, view)];
  return { layers, duration: Math.max(ctx.end, 200) };
}

/** An entering push layer starts off-page on the arrival side. */
function isEntering(p: Plan, ctx: Ctx) {
  const kf = p.anims?.[0]?.kf?.[0]?.transform as string | undefined;
  if (!kf) return false;
  const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(kf);
  if (!m) return false;
  const off = ctx.axis === "x" ? Number(m[1]) : Number(m[2]);
  return off * ctx.dir > 0;
}

function findTop(root: FNode, name: string): FNode | undefined {
  const stack = [{ n: root, x: 0, y: 0 }];
  while (stack.length) {
    const { n, x, y } = stack.pop()!;
    if (n.k === name) return { ...n, x: x + n.x, y: y + n.y };
    n.c?.forEach((c) => stack.push({ n: c, x: x + (n === root ? 0 : n.x), y: y + (n === root ? 0 : n.y) }));
  }
}

/**
 * Every slide change is a crossfade (her rule, 2026-11-29), apart from the
 * moments she set by hand:
 *  - 1 → 2: the page pushes up; 2 → 3 (automatic, 180 ms later): the
 *    timeline slides up from the bottom;
 *  - 3 → 4 → 13: the timeline scrolls up (smart animate) and the headline
 *    rises from its own baseline;
 *  - 14 → 7: the case study zooms out of its card into the page, from 0.9×;
 *  - 7 → 15: smart animate, the title stays, the image gives way to role / team;
 *  - 22 → 23: the process row splits and pivot + co-design fit into the gap;
 *  - 81 → 82: the usability-testing tile flies left and becomes the first card;
 *  - 42 → 43: the collage makes room and the AI UX Playground card drifts in;
 *  - #10 → 11: the context cards (CSS in theme.css);
 *  - 83 → 84: participants walk off one by one.
 * Inside a crossfade, one thing leads: see `leadTheEye`.
 */
export function buildTransition(from: number, to: number, reduced: boolean, view: View = FULL): Built {
  const adjacent = Math.abs(to - from) === 1;
  const forward = to > from;
  const pair = `${slides[Math.min(from, to)].name}>${slides[Math.max(from, to)].name}`;
  const walk = [slides[from].name, slides[to].name].every((n) => n.startsWith("83") || n === "84");
  if (!reduced && adjacent) {
    if (walk || pair === "1>2" || pair === "14>7" || pair === "7>15") return referenceTransition(from, to, reduced, view);
    if (pair === "3>4" || pair === "4>13") return timelineStep(from, to, view);
    if (pair === "2>3" && forward) return timelineRise(to, view);
    if (pair === "22>23" && forward) return processSplit(from, to, view);
    if (pair === "81>82" && forward) return tileToCard(from, to, view);
    if (pair === "42>43") return referenceTransition(from, to, reduced, view);
  }
  const below = staticLayers(from, view);
  const above = staticLayers(to, view);
  above[0].anims = [{ kf: [{ opacity: 0 }, { opacity: 1 }], opt: M.page }];
  let duration = Number(M.page.duration);
  if (!reduced && adjacent) duration = Math.max(duration, leadTheEye(above[0].children![0].children!, slides[from], forward && DIVIDERS.has(slides[to].name)));
  return { layers: [...below, ...above], duration };
}

/** 2 → 3: "I'm Aashika." holds; the timeline slides up from the bottom of the page. */
function timelineRise(to: number, view: View): Built {
  const layers = staticLayers(to, view);
  const rail = layers[0].children![0].children!.find((p) => p.node.k === "Rail");
  if (rail) {
    const { x, y } = rail.node;
    rail.anims = [{ kf: [{ transform: tf(x, y + STAGE.height) }, { transform: tf(x, y) }], opt: { duration: M.push.duration, easing: M.push.ease } }];
  }
  return { layers, duration: M.push.duration };
}

/** 3 → 4 → 13: the timeline scrolls up (smart animate); going forward, the new headline rises from its baseline. */
function timelineStep(from: number, to: number, view: View): Built {
  const built = referenceTransition(from, to, false, view);
  if (to < from) return built;
  const B = slides[to];
  const fresh = (k: string) => {
    if (k !== "Headline" && k !== "Design") return undefined; // the headline lines only, not the "Aashika" label
    const b = B.root.c?.find((n) => n.k === k);
    const a = slides[from].root.c?.find((n) => n.k === k);
    return b && (!a || a.tx !== b.tx) ? b : undefined;
  };
  const reveal = (p: Plan) => {
    const target = p.node.t === "TEX" ? fresh(p.node.k) : undefined;
    if (target && target.tx === p.node.tx) {
      Object.assign(p, staticPlan(target, p.id));
      p.anims = [riseFromMask(target)];
    }
    p.children?.forEach(reveal);
  };
  built.layers.forEach(reveal);
  return { ...built, duration: Math.max(built.duration, Number(M.reveal.duration)) };
}

/** The plan drawing `node`, anywhere under `plans`. */
function planOf(plans: Plan[] | undefined, node: FNode): Plan | undefined {
  for (const p of plans ?? []) {
    if (p.node === node) return p;
    const hit = planOf(p.children, node);
    if (hit) return hit;
  }
}

/**
 * 81 → 82 (smart animate): the usability-testing tile leaves its column, flies
 * to the first slot of the card row and reshapes to the card; the laptop grows
 * to fill it. Everything else crossfades.
 */
function tileToCard(from: number, to: number, view: View): Built {
  const below = staticLayers(from, view);
  const above = staticLayers(to, view);
  above[0].anims = [{ kf: [{ opacity: 0 }, { opacity: 1 }], opt: M.page }];
  const col = slides[from].root.c?.find((n) => n.k === "Method / Usability testing");
  const tile = col?.c?.find((n) => n.k === "Tile");
  const icon = tile?.c?.find((n) => n.k === "Icon");
  const laptop = icon?.c?.[0];
  const card = slides[to].root.c?.find((n) => n.k === "Card / Usability testing");
  const shot = card?.c?.[0];
  const oldTile = tile && planOf(below, tile);
  const newCard = card && planOf(above, card);
  if (!col || !tile || !icon || !laptop || !card || !shot || !oldTile || !newCard) {
    return { layers: [...below, ...above], duration: Number(M.page.duration) };
  }
  oldTile.node = { ...oldTile.node, o: 0 };
  newCard.node = { ...newCard.node, o: 0 };
  // its new neighbours wait until it has passed over them
  const settle = { ...M.page, delay: M.fly.neighbours };
  slides[to].root.c?.forEach((n) => {
    const p = n.k.startsWith("Card /") && n !== card ? planOf(above, n) : undefined;
    if (p) p.anims = [{ kf: [{ opacity: 0 }, { opacity: 1 }], opt: settle }];
  });
  const move = M.fly.move;
  const box = (x: number, y: number, w: number, h: number) => ({ transform: tf(x, y), width: `${w}px`, height: `${h}px` });
  const fly: Plan = {
    id: "fly:usability",
    node: { ...card, c: undefined },
    anims: [{ kf: [box(col.x + tile.x, col.y + tile.y, tile.w, tile.h), box(card.x, card.y, card.w, card.h)], opt: move }],
    children: [
      {
        id: "fly:usability/laptop",
        node: shot,
        anims: [{ kf: [box(icon.x + laptop.x, icon.y + laptop.y, laptop.w, laptop.h), box(shot.x, shot.y, shot.w, shot.h)], opt: move }],
      },
    ],
  };
  return { layers: [...below, ...above, fly], duration: Math.max(Number(move.duration), M.fly.neighbours + Number(M.page.duration)) };
}

/**
 * 22 → 23: the first three steps move left and the last two move right; pivot
 * and co-design fade into the gap they leave.
 */
function processSplit(from: number, to: number, view: View): Built {
  const layers = staticLayers(to, view);
  const row = layers[0].children![0].children!.find((p) => p.node.k === "Frame 37");
  const before = slides[from].root.c?.find((n) => n.k === "Frame 35");
  const move = M.split.move;
  const appear = { ...M.fadeIn, delay: M.split.delay };
  row?.children?.forEach((p) => {
    const n = p.node;
    const old = before?.c?.find((c) => c.k === n.k);
    p.anims = old
      ? [{ kf: [{ transform: tf(old.x, old.y) }, { transform: tf(n.x, n.y) }], opt: move }]
      : [{ kf: [{ opacity: 0, transform: tf(n.x + n.w * 0.015, n.y + n.h * 0.015, 0, 0.97, 0.97) }, { opacity: 1, transform: tf(n.x, n.y) }], opt: appear }];
  });
  return { layers, duration: Math.max(Number(move.duration), M.split.delay + Number(M.fadeIn.duration)) };
}

/** A title rises from behind a mask at its own baseline. */
function riseFromMask(n: FNode, delay = 0): Anim {
  return {
    kf: [
      { transform: tf(n.x, n.y + n.h), clipPath: "inset(0 0 100% 0)" },
      { transform: tf(n.x, n.y), clipPath: "inset(0)" },
    ],
    opt: { ...M.reveal, delay },
  };
}

/**
 * One thing leads (DESIGN_SYSTEM.md → Motion). Whatever is identical on both
 * slides stays as it is. Arriving at a divider (`reveal`), its chapter title
 * rises from a mask. Otherwise new content, everything below the heading row,
 * follows the heading by `M.lead`. Returns how long the lead takes.
 */
function leadTheEye(entering: Plan[], from: SlideData, reveal: boolean): number {
  const before = new Set((from.root.c ?? []).map((n) => JSON.stringify(n)));
  let end = 0;
  for (const p of entering) {
    const n = p.node;
    if (p.anims?.length || n.t === "NAV" || before.has(JSON.stringify(n))) continue;
    if (reveal && (n.k === "Chapter title" || findTop(n, "Chapter title"))) {
      p.anims = [riseFromMask(n, M.lead)];
    } else if (n.y > HEADING_ROW) {
      p.anims = [{ kf: [{ opacity: 0 }, { opacity: n.o ?? 1 }], opt: { ...M.page, delay: M.lead } }];
    } else continue;
    end = M.lead + Number(M.page.duration);
  }
  return end;
}

/** Headings sit at y 40 (DESIGN_SYSTEM.md → Canvas). */
const HEADING_ROW = 40;
