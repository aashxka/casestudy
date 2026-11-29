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
    const outgoing = below[0].children?.[0].children ?? [];
    const move = (p: Plan | undefined, dx: number, dy: number, scale = 1, exit = false, delay = 0) => {
      if (!p) return;
      const { x, y } = p.node;
      const frames = [{ transform: tf(x + dx, y + dy, 0, scale, scale) }, { transform: tf(x, y) }];
      p.anims = [{ kf: exit ? frames.reverse() : frames, opt: { duration: 350, delay, easing: "cubic-bezier(0,0,.2,1)" } }];
      duration = Math.max(duration, delay + 350);
    };
    if (incoming === "2") {
      move(below[0], 0, -view.h, 1, true);
      move(above[0], 0, view.h);
    } else if (incoming === "3") {
      move(entering.find(p => p.node.k === "Rail"), 0, STAGE.height, 1, false, 180);
    } else if (incoming === "14") {
      outgoing.filter(p => ["Headline", "Design"].includes(p.node.k)).forEach(p => move(p, 0, -100, 1, true));
      move(above[0], 0, view.h);
    } else if (incoming === "7") {
      move(above[0], view.w * .05, view.h * .05, .9);
      above[0].anims!.push({ kf: [{ opacity: 0 }, { opacity: 1 }], opt: standard });
    } else if (incoming === "16") {
      move(entering.find(p => p.node.t !== "NAV"), -STAGE.width, 0);
    } else if (incoming === "82") {
      const method = outgoing.find(p => p.node.k === "Method / Usability testing");
      const oldTile = method?.children?.find(p => p.node.k === "Tile");
      const tile = entering.find(p => p.node.k === "Tile");
      if (method && oldTile && tile) {
        const a = oldTile.node, b = tile.node;
        tile.anims = [{ kf: [
          { transform: tf(method.node.x + a.x, method.node.y + a.y, 0, a.w / b.w, a.h / b.h) },
          { transform: tf(b.x, b.y) }
        ], opt: { duration: 350, easing: "cubic-bezier(0,0,.2,1)" } }];
        oldTile.node = { ...a, o: 0 };
        above[0].anims = undefined;
        const details = entering.find(p => p.node.k === "Frame 2087324837");
        if (details) details.anims = [{ kf: [{ opacity: 0 }, { opacity: 1 }], opt: { ...standard, delay: 300 } }];
        duration = 600;
      }
    } else {
      const builds: Record<string, string> = { "79": "Method / Competitor analysis", "80": "Method / Secondary research", "81": "Method / Usability testing", "25": "Goal question" };
      move(entering.find(p => p.node.k === builds[incoming]), 0, 24);
    }
  }
  return { layers: [...below, ...above], duration };
}
