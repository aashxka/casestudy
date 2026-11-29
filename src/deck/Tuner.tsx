import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { useEffect } from "react";
import { DEFAULT_MOTION as D, M } from "../system/motion";

/**
 * ?tune — live motion dials. Values apply to the next transition.
 * Use DialKit's Copy to paste tuned values back into DEFAULT_MOTION.
 */
export default function Tuner() {
  const v = useDialKit("Deck motion", {
    intro: {
      enter: { type: "easing", duration: D.enterY.duration, ease: D.enterY.ease },
      exit: { type: "easing", duration: D.exitY.duration, ease: D.exitY.ease },
      distance: [D.distanceY, 0, 240, 4],
    },
    caseStudy: {
      enter: { type: "easing", duration: D.enterX.duration, ease: D.enterX.ease },
      exit: { type: "easing", duration: D.exitX.duration, ease: D.exitX.ease },
      distance: [D.distanceX, 0, 400, 4],
      parallax: [D.parallax, 0, 1, 0.05],
    },
    timing: {
      handoffIntro: [D.handoffY, 0, 0.6, 0.01],
      handoffCase: [D.handoffX, 0, 0.6, 0.01],
      staggerExit: [D.staggerExit, 0, 0.3, 0.01],
      staggerEnter: [D.staggerEnter, 0, 0.3, 0.01],
      staggerItem: [D.staggerItem, 0, 0.2, 0.005],
    },
    morph: { type: "spring", visualDuration: 0.8, bounce: 0 },
    push: { type: "easing", duration: D.push.duration, ease: D.push.ease },
    pushTrail: [D.pushTrail, 0, 240, 2],
  });

  useEffect(() => {
    // DialKit returns a TransitionConfig; read it loosely.
    const ez = (t: unknown) => {
      const c = t as { duration?: number; ease?: [number, number, number, number] };
      return { duration: c.duration ?? 0.5, ease: c.ease ?? [0.16, 1, 0.3, 1] as [number, number, number, number] };
    };
    M.enterY = ez(v.intro.enter);
    M.exitY = ez(v.intro.exit);
    M.distanceY = v.intro.distance;
    M.enterX = ez(v.caseStudy.enter);
    M.exitX = ez(v.caseStudy.exit);
    M.distanceX = v.caseStudy.distance;
    M.parallax = v.caseStudy.parallax;
    M.handoffY = v.timing.handoffIntro;
    M.handoffX = v.timing.handoffCase;
    M.staggerExit = v.timing.staggerExit;
    M.staggerEnter = v.timing.staggerEnter;
    M.staggerItem = v.timing.staggerItem;
    M.morph = v.morph as typeof M.morph;
    M.push = ez(v.push);
    M.pushTrail = v.pushTrail;
  }, [v]);

  return (
    <div data-dialkit onClick={(e) => e.stopPropagation()}>
      <DialRoot position="top-right" theme="light" defaultOpen productionEnabled />
    </div>
  );
}
