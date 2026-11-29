import { motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { M, nav } from "../system/motion";
import { grid, STAGE } from "../system/tokens";
import { Rise } from "./scene";

/**
 * The intro's timeline rail (Figma frames 2–4). One continuous dotted line;
 * stops are grouped per slide. Each slide scrolls the rail so its group's
 * first stop lands on the focus line: the rail keeps moving up.
 */
export type RailStop = {
  lines?: string[]; // label lines, right-aligned left of the line
  year?: string;
  image?: string;
  photo?: { w: number; h: number; rotate?: number }; // loose photo, no label
  height?: number; // empty stop (dot only)
};

const LINE_X = grid.railLineX;
const DOT = 11.5;
const MEDIA_X = LINE_X + DOT / 2 + 12;
const LABEL_RIGHT = STAGE.width - (LINE_X - DOT / 2 - 12);
const MEDIA = { w: 214, h: 142.5 };
// Big enough that the next group always starts below the stage.
const GROUP_GAP = 440;

export function Rail({ groups, active }: { groups: RailStop[][]; active: number }) {
  const groupRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [tops, setTops] = useState<number[]>([]);
  useLayoutEffect(() => {
    setTops(groupRefs.current.map((el) => el?.offsetTop ?? 0));
  }, [groups]);

  const y = grid.railFocusY - (tops[active] ?? 0);

  return (
    <div className="rail" aria-hidden>
      <motion.div
        className="abs"
        style={{ left: 0, top: 0, width: STAGE.width }}
        initial={false}
        animate={nav.reduced ? { y, opacity: [1, 0, 1] } : { y }}
        transition={
          nav.reduced
            ? { y: { duration: 0, delay: 0.22 }, opacity: { duration: 0.44, ease: "linear" } }
            : M.morph
        }
      >
        <Rise layer={2} item={0}>
          <div className="rail__line" style={{ left: LINE_X - 0.5, top: -1600, height: 6000 }} />
        </Rise>
        {groups.map((stops, g) => (
          <div
            key={g}
            ref={(el) => {
              groupRefs.current[g] = el;
            }}
            style={{ display: "flex", flexDirection: "column", gap: g === 2 ? 24 : 45, marginBottom: GROUP_GAP }}
          >
            {stops.map((s, i) => (
              <Rise key={i} layer={2} item={i + 1} className="rail__stop" style={{ height: stopHeight(s) }}>
                <span className="rail__dot" style={{ left: LINE_X - DOT / 2, top: 0 }} />
                {s.lines && (
                  <p className="rail__label t-label" style={{ right: LABEL_RIGHT, top: 18 }}>
                    {s.lines.map((l) => (
                      <span key={l} style={{ display: "block" }}>
                        {l}
                      </span>
                    ))}
                    {s.year && <span className="year">{s.year}</span>}
                  </p>
                )}
                {s.image && !s.photo && (
                  <img className="rail__media" src={s.image} alt="" style={{ left: MEDIA_X, top: 0, width: MEDIA.w, height: MEDIA.h }} />
                )}
                {s.image && s.photo && (
                  <img
                    className="rail__media rail__media--photo"
                    src={s.image}
                    alt=""
                    style={{
                      left: MEDIA_X,
                      top: 0,
                      width: s.photo.w,
                      height: s.photo.h,
                      rotate: `${s.photo.rotate ?? 0}deg`,
                    }}
                  />
                )}
              </Rise>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function stopHeight(s: RailStop) {
  if (s.photo) return s.photo.h;
  if (s.image) return MEDIA.h;
  return s.height ?? 186;
}
