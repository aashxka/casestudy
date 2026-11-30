import { useEffect, useState } from "react";
import "./design-system.css";

/**
 * The Verdigris design-system parts, live, for the "Design system" slide
 * (her ask, 2026-11-30). Each one is the prototype's component
 * (aashxka/verdigirs-prototype) rebuilt without its store: copy and numbers
 * are the prototype's, and each part plays its own state on a loop so the
 * motion shows while she talks.
 */
export function DesignSystemPart({ name }: { name: string }) {
  const Part = PARTS[name];
  return <div className="vds">{Part ? <Part /> : null}</div>;
}

const PARTS: Record<string, () => React.ReactNode> = {
  thinking: Thinking,
  investigate: Investigate,
  cause: SelectedCause,
  composer: Composer,
  simulate: Simulate,
};

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A counter that steps every `ms` and wraps at `n` (holds the last step when motion is reduced). */
function useLoop(n: number, ms: number | ((i: number) => number)) {
  const [i, setI] = useState(() => (reduced() ? n - 1 : 0));
  useEffect(() => {
    if (reduced()) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), typeof ms === "function" ? ms(i) : ms);
    return () => clearTimeout(t);
  }, [i, n, ms]);
  return i;
}

/* generative-loaders "matrix": 25 dots, each delayed by its distance from the centre */
const DOTS = Array.from({ length: 25 }, (_, i) => {
  const d = Math.abs((i % 5) - 2) + Math.abs(Math.floor(i / 5) - 2);
  return { i, d };
});
const DOT_COLOUR = ["#0fc8c3", "#009db7", "#008db1", "#007fac", "#0072a9", "#0065a5", "#318d9f", "#5bb492", "#85da7b"];
function Matrix({ size = 24 }: { size?: number }) {
  return (
    <span className="matrix" style={{ width: size, height: size }} aria-hidden>
      {DOTS.map(({ i, d }) => (
        <i
          key={i}
          style={{
            width: (size / 5) * (0.72 - d * 0.07),
            height: (size / 5) * (0.72 - d * 0.07),
            animationDelay: `${d * -0.13 - i * 0.008}s`,
            background: DOT_COLOUR[(i % 5) + Math.floor(i / 5)],
          }}
        />
      ))}
    </span>
  );
}

/* 1 · Show thinking: the trace's steps land one by one; the one in progress carries the loader */
const STEPS = [
  { title: "Read alert on PDU-01-A9F", live: "Reading alert on PDU-01-A9F", time: "0.4s" },
  { title: "Compared with 14 past incidents", live: "Comparing with 14 past incidents", time: "2.6s" },
  { title: "Ranked likely causes", live: "Ranking likely causes", time: "1.1s" },
];
function Thinking() {
  // 0 … 7: step k arrives at 2k (in progress) and is done at 2k + 1; then a beat, then again
  const phase = useLoop(STEPS.length * 2 + 1, (p) => (p === STEPS.length * 2 ? 1800 : p % 2 ? 420 : 900));
  return (
    <section className="vds-thinking" aria-label="Show thinking">
      <h4>Thinking</h4>
      <ol>
        {STEPS.map((s, k) => {
          const shown = phase >= 2 * k;
          const live = phase === 2 * k;
          return (
            <li key={s.title} className={shown ? "in" : ""}>
              <span className="rail" />
              <span className="dot" />
              <article>
                {live && <Matrix size={20} />}
                <span className={`t${live ? " live" : ""}`}>{live ? `${s.live}…` : s.title}</span>
                {!live && <span className="time mono">{s.time}</span>}
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* 2 · Investigate with AI: rest → click → Investigating… (the ring turns into the sweep), and back */
function Investigate() {
  const loading = useLoop(2, (s) => (s ? 3200 : 1600)) === 1;
  return (
    <button type="button" tabIndex={-1} className="vds-investigate" style={{ width: loading ? 123 : 149 }} aria-busy={loading || undefined}>
      <span className={`label${loading ? " out-up" : ""}`}>Investigate with AI</span>
      <span className={`label${loading ? "" : " out-down"}`}>Investigating…</span>
      <span className="ring rest" style={{ opacity: loading ? 0 : 1 }} aria-hidden />
      <span className="ring sweep" style={{ opacity: loading ? 1 : 0 }} aria-hidden />
    </button>
  );
}

/* 3 · The selected root-cause tile */
function SelectedCause() {
  return (
    <article className="vds-cause" aria-label="Rack 14 is overloading PDU-01-A9F">
      <header>
        <span className="rank tab">1</span>
        <h4>Rack 14 is overloading PDU-01-A9F</h4>
        <span className="badge danger">Most likely</span>
      </header>
      <p>12 new servers came on at 12:22. Distortion jumped within 8 min. Same thing happened in March.</p>
      <div className="odds">
        <div className="fig tab">
          <span className="now">76%</span>
          <span className="arrow">→</span>
          <span className="after">12%</span>
        </div>
        <span className="line">UPS-2 failure risk in 6 hours if rack 14’s load moves to PDU-02</span>
      </div>
    </article>
  );
}

/* 4 · The chat box while the assistant searches */
function Composer() {
  return (
    <div className="vds-composer" aria-label="Ask Signals Assistant">
      <span className="bloom" aria-hidden />
      <div className="field">
        <span className="status">
          <Matrix />
          Thinking…
        </span>
        <span className="stop" aria-label="Stop">
          <i />
        </span>
      </div>
      <span className="beam" aria-hidden />
    </div>
  );
}

/* 5 · Simulate: the lever steps 0 → 3.8 kW and the odds roll down with it */
const RACK = [
  { label: "0 kW", x: 0, odds: 76 },
  { label: "1.0 kW", x: 123.42, odds: 58 },
  { label: "2.0 kW", x: 246.84, odds: 35 },
  { label: "3.8 kW", x: 469, odds: 12 },
];
const risk = (o: number) => (o >= 70 ? "High" : o >= 30 ? "Medium" : "Low");
const TONE = { High: "danger", Medium: "warning", Low: "teal" } as const;
function Simulate() {
  const stop = useLoop(RACK.length, (s) => (s === RACK.length - 1 ? 2600 : s === 0 ? 1600 : 1100));
  const after = RACK[stop].odds;
  const level = risk(after);
  return (
    <section className="vds-sim" aria-label="Simulate the UPS-2 failure odds">
      <div className="boxes">
        <div className="box">
          <span className="k">Now</span>
          <span className="v">
            <span className="num High tab">76%</span>
            <span className="badge danger">High</span>
          </span>
        </div>
        <div className="box">
          <span className="k on">After</span>
          <span className="v">
            <span className={`num ${level}`}>
              <Rolling value={after} />%
            </span>
            <span className="chips">
              <span className={`badge ${TONE[level]}`}>{level}</span>
              {stop > 0 && <span className="badge teal tab">−{76 - after} pts</span>}
            </span>
          </span>
        </div>
      </div>
      <div className="lever">
        <h5>Lower the odds</h5>
        <div>
          <div className="row">
            <span className="name">Move rack 14 load to PDU-02</span>
            <span className={`val mono${stop === 0 ? " zero" : ""}`}>{RACK[stop].label}</span>
          </div>
          <div className="track" aria-hidden>
            <span className="bar" />
            {RACK.map((s) => (
              <span key={s.label} className="tick" style={{ left: s.x + 6 }} />
            ))}
            <span className="fill" style={{ width: RACK[stop].x + 8 }} />
            <span className="knob" style={{ transform: `translateX(${RACK[stop].x}px)` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* The odds digits roll, as in the prototype (each digit a column of 0–9) */
function Rolling({ value }: { value: number }) {
  const digits = String(value).split("").map(Number);
  return (
    <span style={{ display: "inline-flex", height: 36, overflow: "hidden" }} className="tab">
      {digits.map((d, i) => (
        <span key={`${digits.length}-${i}`} style={{ display: "flex", flexDirection: "column", transform: `translateY(${-d * 36}px)`, transition: "transform 520ms cubic-bezier(0.2, 0.9, 0.25, 1.06)" }}>
          {Array.from({ length: 10 }, (_, n) => (
            <span key={n} style={{ height: 36 }}>
              {n}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
