import { staticPlan, tf, type Plan } from "./render";
import { slides, STAGE } from "./slides";
import type { SlideData } from "./types";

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

export function buildTransition(from: number, to: number, reduced: boolean, view: View = FULL): Built {
  const below = staticLayers(from, view);
  const above = staticLayers(to, view);
  const standard = { duration: 300, easing: "cubic-bezier(.4,0,.2,1)" };
  above[0].anims = [{ kf: [{ opacity: 0 }, { opacity: 1 }], opt: standard }];
  const entering = above[0].children?.[0].children ?? [];
  let duration = 300;
  if (!reduced && to === from + 1) {
    const incoming = slides[to].name;
    const layer = incoming === "82" ? "Tile" : incoming === "25" ? "Goal question" : null;
    const build = entering.find(p => p.node.k === layer);
    if (build) {
      const { x, y } = build.node;
      build.anims = [{
        kf: [{ opacity: 0, transform: tf(x, y + 24) }, { opacity: 1, transform: tf(x, y) }],
        opt: { duration: 350, easing: "cubic-bezier(0,0,.2,1)" }
      }];
      duration = 350;
    }
  }
  return { layers: [...below, ...above], duration };
}
