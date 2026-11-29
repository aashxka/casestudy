import { Rail, type RailStop } from "../deck/Rail";
import { Lines, Rise, Swap } from "../deck/scene";
import type { SlideDef } from "../deck/types";

/** Intro chapter — VERDIGRIS Figma frames 1–6. Everything travels up. */

const RAIL: RailStop[][] = [
  // Frame 2 · career
  [
    { lines: ["MS Human Centered Design", "+ Engineering"], year: "2026", image: "/media/uw-campus.jpg" },
    { lines: ["Sound Transit -", "Capstone"], year: "2026", image: "/media/sound-transit.jpg" },
    { lines: ["Verdigris -", "Product Design Apprentice"], year: "2025", image: "/media/verdigris.png" },
    { lines: ["Elastic Path -", "UX Designer"], year: "2022 - 2024", image: "/media/elastic-path.png" },
  ],
  // Frame 3 · why design (stops still to be filled in Figma)
  [{ height: 186 }, { height: 186 }],
  // Frame 4 · outside of design
  [
    { image: "/media/tablet.jpg", photo: { w: 243, h: 186, rotate: -0.89 } },
    { image: "/media/croissant.jpg", photo: { w: 145, h: 185, rotate: -0.33 } },
    { image: "/media/judo.png", photo: { w: 249, h: 191 } },
  ],
];

const ABOUT_HEADLINES = [
  ["I’m", "Aashika."],
  ["Why", "design"],
  ["Outside of", "design"],
];

/** Frames 2–4 are one scene: the headline swaps in place, the rail scrolls up. */
function About({ group }: { group: number }) {
  const lines = ABOUT_HEADLINES[group];
  return (
    <>
      <Swap id={lines.join(" ")} className="fill">
        <Lines lines={lines} token="display" as="h1" style={{ position: "absolute", left: 60, bottom: 60 }} />
      </Swap>
      <Rail groups={RAIL} active={group} />
    </>
  );
}

function CaseStudies() {
  const cards = [
    { caption: "Chatbot to Investigative AI", top: 43 },
    { caption: "Improved product creation workflow", top: 431 },
  ];
  return (
    <>
      <Lines lines={["Case", "Studies"]} token="display" as="h1" className="abs" style={{ left: 60, bottom: 60 }} />
      {cards.map((c, i) => (
        <Rise key={c.caption} layer={2} item={i} at={1} className="abs" style={{ left: 737, top: c.top, width: 467 }}>
          <div className="placeholder" style={{ height: 310 }} />
          <p className="t-label" style={{ marginTop: 12, fontFamily: "var(--font-ui)", fontSize: 19 }}>
            {c.caption}
          </p>
        </Rise>
      ))}
    </>
  );
}

export const introSlides: SlideDef[] = [
  {
    id: "hello",
    chapter: "intro",
    surface: "bubblegum",
    render: () => (
      <Lines
        lines={["Hi, Rebecca", "and Terence!"]}
        token="display"
        as="h1"
        className="abs"
        style={{ left: 60, top: 60 }}
      />
    ),
  },
  { id: "aashika", chapter: "intro", surface: "aubergine", scene: "about", render: () => <About group={0} /> },
  {
    id: "why-design",
    chapter: "intro",
    surface: "aubergine",
    scene: "about",
    label: "Aashika",
    render: () => <About group={1} />,
  },
  {
    id: "outside-design",
    chapter: "intro",
    surface: "aubergine",
    scene: "about",
    label: "Aashika",
    render: () => <About group={2} />,
  },
  {
    id: "case-studies",
    chapter: "intro",
    surface: "aubergine",
    label: "Aashika",
    steps: 1,
    render: () => <CaseStudies />,
  },
];
