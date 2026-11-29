import { motion } from "motion/react";
import { Lines, Rise } from "../deck/scene";
import type { SectionId, SlideDef } from "../deck/types";
import { M, morph, nav } from "../system/motion";
import {
  Card,
  Heading,
  Note,
  People,
  Row,
  Screen,
  Step,
  Table,
  Title,
  X,
  useStep,
} from "./blocks";

/**
 * Case study: "Chatbot to investigative AI" (Verdigris).
 * Content from the doordash Figma Slides deck (slide 7 → end, skipped slides
 * left out), styled after VERDIGRIS frames 7–11. Everything drifts left;
 * the section nav stays put.
 */

/* ── Cover (frames 7 → 8): one scene, the panel drifts away, role + team arrive ── */
function Cover({ detail }: { detail: boolean }) {
  return (
    <>
      <div className="abs" style={{ left: X, top: X }}>
        <Lines lines={["Chatbot to investigative AI"]} token="title" as="h1" />
        <Rise layer={1}>
          <p className="t-subtitle" style={{ marginTop: 12 }}>
            Verdigris Technologies
          </p>
        </Rise>
      </div>
      <Rise layer={2} show={!detail} className="abs" style={{ left: X, top: 252, width: 1200, height: 540 }}>
        <Screen radius={16} style={{ width: "100%", height: "100%", background: "var(--well)" }} />
      </Rise>
      <Rise layer={3} show={detail} className="abs t-meta" style={{ left: X, bottom: X, display: "grid", gap: 12 }}>
        <p>
          Role&ensp;Product Designer, Prototyper, Usability Researcher
        </p>
        <p>
          Team&ensp;3 graduate teammates, Head of Product, Developer, CTO
        </p>
      </Rise>
    </>
  );
}

/* ── Criteria (research → workflow table): the card widens into the table ── */
const CRITERIA: [string, string][] = [
  ["Understand what to prompt in under 10 seconds", "8 of 9 couldn't scan the response well enough to act"],
  ["Know what to do next in under 30 seconds", "9 of 9 wanted the next step named"],
  ["Trust the answer", "9 of 9 asked where the responses came from"],
  ["Fit the real workflow", "Didn't fit the tools or places technicians work in"],
  ["Recover from uncertainty", "No one got this far"],
];

function CriteriaCard({ table, revealed }: { table: boolean; revealed: number }) {
  const width = table ? 780 : 380;
  return (
    <motion.div
      className="well"
      initial={false}
      animate={{ width }}
      transition={morph()}
      style={{ background: "var(--well)", borderRadius: 8, padding: "26px 28px 14px", color: "var(--graphite)" }}
    >
      <div
        className="step-tag"
        style={{ position: "relative", paddingBottom: 14, borderBottom: "1px solid rgba(27,27,27,.2)", opacity: 0.7 }}
      >
        Criteria for success
        <motion.span
          className="abs"
          style={{ left: 360, top: 0 }}
          initial={false}
          animate={{ opacity: table ? 1 : 0 }}
          transition={{ duration: 0.4 }}
        >
          Usability test results
        </motion.span>
      </div>
      {CRITERIA.map(([c, r], i) => (
        <Rise key={c} layer={2} item={i} style={{ position: "relative", padding: "14px 0", minHeight: 62 }}>
          <p className="t-body" style={{ width: 300, lineHeight: 1.45, fontSize: 17 }}>
            {c}
          </p>
          <motion.p
            className="abs t-body"
            style={{ left: 360, top: 14, width: 330, lineHeight: 1.45, fontSize: 17 }}
            initial={false}
            animate={{ opacity: revealed > i ? 1 : 0, x: revealed > i || nav.reduced ? 0 : 24 }}
            transition={M.enterX}
          >
            {r}
            <span className="abs" style={{ left: 350, top: 5 }}>
              <svg className="fail-mark" width="12" height="12" viewBox="0 0 12 12" aria-label="failed" role="img">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
          </motion.p>
        </Rise>
      ))}
    </motion.div>
  );
}

function Criteria({ table }: { table: boolean }) {
  const step = useStep();
  const revealed = table ? step : 0;
  return (
    <>
      <Heading lines={["The chatbot didn’t fit their workflow."]} show={table} />
      <motion.div
        className="abs"
        style={{ left: 250, top: 128 }}
        initial={false}
        animate={{ x: table ? 0 : 200, y: table ? 0 : -18 }}
        transition={morph()}
      >
        <CriteriaCard table={table} revealed={revealed} />
      </motion.div>
      {table && <People remaining={[9, 7, 5, 3, 1, 0][revealed]} style={{ left: 250, top: 640 }} />}
    </>
  );
}

/* ── Pivot: the failed table tilts away; what others do lands on top ── */
function Collage() {
  const step = useStep();
  return (
    <>
      <motion.div
        className="abs"
        initial={false}
        animate={step === 0 ? { x: 0, y: 0, rotate: 0, scale: 1 } : { x: -210, y: -60, rotate: -8, scale: 0.64 }}
        transition={morph()}
        style={{ left: 250, top: 90, transformOrigin: "30% 30%" }}
      >
        <Rise layer={1}>
          <CriteriaStatic />
        </Rise>
      </motion.div>
      {[0, 1, 2].map((i) => (
        <Rise key={i} layer={2} item={i} at={1} className="abs" style={{ left: 300 + i * 150, top: 470 }}>
          <Screen style={{ width: 118, height: 118, rotate: `${[-4, 3, -2][i]}deg`, background: "#E2E5E3" }} />
        </Rise>
      ))}
      <Rise layer={2} at={2} className="abs" style={{ left: 760, top: 250 }}>
        <Screen style={{ width: 420, height: 250, rotate: "8deg", background: "#E2E5E3" }} radius={10} />
      </Rise>
    </>
  );
}

function CriteriaStatic() {
  return (
    <div style={{ background: "var(--well)", borderRadius: 8, padding: "26px 28px 14px", width: 780, color: "var(--graphite)" }}>
      <div className="step-tag" style={{ display: "flex", paddingBottom: 14, borderBottom: "1px solid rgba(27,27,27,.2)", opacity: 0.7 }}>
        <span style={{ width: 360 }}>Criteria for success</span>
        <span>Usability test results</span>
      </div>
      {CRITERIA.map(([c, r]) => (
        <div key={c} style={{ display: "flex", padding: "14px 0", minHeight: 62 }}>
          <p className="t-body" style={{ width: 360, paddingRight: 60, lineHeight: 1.45, fontSize: 17 }}>
            {c}
          </p>
          <p className="t-body" style={{ width: 330, lineHeight: 1.45, fontSize: 17 }}>
            {r}
          </p>
          <span style={{ paddingTop: 5 }}>
            <svg className="fail-mark" width="12" height="12" viewBox="0 0 12 12" aria-label="failed" role="img">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Process: the plan, then what actually happened ── */
function Process() {
  const step = useStep();
  const plan: [string, string][] = [
    ["Sep", "Project kickoff"],
    ["Sep–Oct", "Usability Study"],
    ["Nov", "Synthesize evidence"],
    ["Nov", "Design hypothesis"],
    ["Dec", "Test & hand off"],
  ];
  const actual: [string, string, boolean?][] = [
    ["Sep", "Project kickoff"],
    ["Sep–Oct", "Usability Study"],
    ["Nov", "Synthesize evidence"],
    ["Nov", "Pivot", true],
    ["Nov", "Co-design", true],
    ["Dec", "Test & hand off"],
  ];
  return (
    <>
      <Heading lines={["Process"]} />
      <motion.div
        className="abs"
        style={{ left: 0, right: 0, top: 150 }}
        initial={false}
        animate={{ opacity: step ? 0.22 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <Row top={0} gap={20}>
          {plan.map(([t, s], i) => (
            <Step key={s} tag={t} text={s} item={i} width={200} />
          ))}
        </Row>
      </motion.div>
      <div className="abs" style={{ left: 120, top: 300, width: 1040, display: "flex", flexWrap: "wrap", gap: "28px 0" }}>
        {actual.map(([t, s, key], i) => (
          <div key={s} style={{ display: "flex", alignItems: "center" }}>
            <Step tag={t} text={s} keyStep={key} item={i} at={1} width={196} />
            {i < actual.length - 1 && (
              <Rise layer={2} item={i} at={1} className="t-label" style={{ width: 48, textAlign: "center", opacity: 0.8 }}>
                →
              </Rise>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

/* ── Design iterations (three slides, one scene: the heading holds) ── */
function Iterations({ v }: { v: 0 | 1 | 2 }) {
  return (
    <>
      <Heading lines={["Design iterations"]} />
      {[0, 1].map((i) => (
        <Rise key={i} layer={2} item={i} show={v === 0} className="abs" style={{ left: X + i * 620, top: 140, width: 580 }}>
          <p className="t-body" style={{ height: 64, lineHeight: 1.5, maxWidth: 480 }}>
            {i === 0
              ? "Our task was to reduce and make the immense amount of information usable, intuitively."
              : "Using their existing design system did not mean the colours and styling were used tastefully."}
          </p>
          <Screen style={{ height: 380 }} />
        </Rise>
      ))}
      <Rise layer={2} show={v === 1} className="abs" style={{ left: X, top: 140 }}>
        <Screen style={{ width: 360, height: 540 }} />
      </Rise>
      <div className="abs" style={{ left: 400, top: 170, display: "grid", gap: 120, width: 520 }}>
        {["Copy was too wordy and not always helpful to the technicians.", "Icons everywhere!", "Components did not look polished."].map(
          (t, i) => (
            <Rise key={t} layer={3} item={i} show={v === 1} className="note">
              <span className="note__leader" style={{ maxWidth: 60 }} />
              <span className="note__dot" />
              <span className="t-body" style={{ width: 300, lineHeight: 1.5 }}>
                {t}
              </span>
            </Rise>
          ),
        )}
      </div>
      <div
        className="abs"
        style={{ left: X, top: 140, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, width: 1200 }}
      >
        {Array.from({ length: 18 }, (_, i) => (
          <Rise key={i} layer={2} item={i * 0.35} show={v === 2}>
            <Screen style={{ height: 160 }} />
          </Rise>
        ))}
      </div>
    </>
  );
}

/* ── Usability test after redesign (two slides, one scene) ── */
function Usability({ results }: { results: boolean }) {
  return (
    <>
      <Heading lines={["Usability test after redesign"]} />
      <Rise layer={2} show={!results} className="abs" style={{ left: X, top: 140 }}>
        <Screen style={{ width: 760, height: 470 }} />
      </Rise>
      <Rise layer={1} show={results} className="abs t-body" style={{ left: X, top: 112, width: 640, lineHeight: 1.6, fontSize: 18 }}>
        Guided troubleshooting and inspectable evidence showed promise in helping technicians investigate faults more
        independently.
      </Rise>
      <Row top={270}>
        {[
          ["Identified the root cause"],
          ["Trusted the evidence"],
          ["Identified next steps independently… confidence varied"],
        ].map(([t], i) => (
          <Card key={t} title={<span style={{ fontSize: 40, fontWeight: 600 }}>3/3</span>} item={i} show={results}>
            {t}
          </Card>
        ))}
      </Row>
    </>
  );
}

/* ── Split: heading left, list right ── */
function Split({ heading, items }: { heading: string; items: string[] }) {
  return (
    <>
      <Lines lines={[heading]} token="heading" className="abs" style={{ left: X, top: 300 }} />
      <Rise layer={2} className="abs t-body" style={{ left: 700, top: 296, width: 520, fontSize: 20, lineHeight: 1.6 }}>
        <ul style={{ paddingLeft: "1.1em" }}>
          {items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Rise>
    </>
  );
}

const sec = (section: SectionId) => ({ chapter: "case" as const, section });

export const verdigrisSlides: SlideDef[] = [
  { id: "cover", chapter: "case", surface: "cover", scene: "cover", render: () => <Cover detail={false} /> },
  { id: "cover-detail", chapter: "case", surface: "paper", scene: "cover", render: () => <Cover detail /> },

  /* Context */
  { id: "context", ...sec("context"), surface: "mint", render: () => <Title lines={["Context"]} /> },
  {
    id: "context-cards",
    ...sec("context"),
    surface: "paper",
    render: () => (
      <Row top={276}>
        <Card title="Company" item={0}>
          Verdigris is an AI-native IoT company that helps operation technicians prevent outages.
        </Card>
        <Card title="Users" item={1}>
          <ul>
            <li>Data centre technicians</li>
            <li>Operation Technicians</li>
            <li>Building Energy Managers</li>
          </ul>
        </Card>
        <Card title="Scope" item={2}>
          Usability study for a graduate school project → designing + building new AI assistant that the company adopted!
        </Card>
      </Row>
    ),
  },
  {
    id: "impact",
    ...sec("context"),
    surface: "paper",
    render: () => (
      <Rise layer={2} className="abs card" style={{ left: 172, top: 286, width: 935, minHeight: 200 }}>
        <h3 className="t-card">Impact</h3>
        <div className="t-body" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28, fontSize: 18 }}>
          <p>I helped shape a product pivot.</p>
          <p>The AI assistant is now in founders beta.</p>
          <p>I created 24 new design system components.</p>
        </div>
      </Rise>
    ),
  },

  /* Problem space */
  { id: "problem", ...sec("problem"), surface: "mint", render: () => <Title lines={["Problem Space"]} /> },
  {
    id: "quote",
    ...sec("problem"),
    surface: "paper",
    render: () => (
      <div className="abs" style={{ left: X, top: X, width: 900 }}>
        <Rise layer={0}>
          <img src="/media/jimit-avatar.png" alt="" style={{ width: 65, height: 87, mixBlendMode: "luminosity" }} />
        </Rise>
        <Lines
          lines={["“Technicians don't want to know how to analyze the charts.", "They just want the building to run efficiently.”"]}
          token="quote"
          layer={1}
          style={{ marginTop: 24, color: "var(--graphite)" }}
        />
        <Rise layer={2} className="muted" style={{ marginTop: 15, color: "var(--graphite)" }}>
          <p style={{ fontFamily: "var(--font-text)", fontSize: 20, lineHeight: 1.5 }}>Jimit Shah, Head of Product @ Verdigris</p>
        </Rise>
      </div>
    ),
  },
  {
    id: "fdd-prototype",
    ...sec("problem"),
    surface: "paper",
    render: () => (
      <Rise layer={2} className="abs" style={{ left: 190, top: 60 }}>
        <Screen style={{ width: 900, height: 560 }} radius={10} />
        <p className="t-label" style={{ marginTop: 14 }}>
          FDD Copilot prototype
        </p>
      </Rise>
    ),
  },
  {
    id: "business-goals",
    ...sec("problem"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Business Goals"]} />
        <Lines
          lines={["Will the chatbot interface work", "as an assistant to technicians in", "their day-day tasks?"]}
          token="quote"
          layer={1}
          className="abs"
          style={{ left: X, top: 150 }}
        />
        <div
          className="abs"
          style={{ left: 700, top: 110, display: "grid", gridTemplateColumns: "repeat(2, 240px)", gap: 24 }}
        >
          {["Accelerate fault resolution", "Market differentiation", "Increase product adoption", "Build trust in AI"].map((t, i) => (
            <Card key={t} glyph item={i} style={{ width: 240, minHeight: 250 }}>
              <span style={{ fontSize: 18, lineHeight: 1.4, display: "block" }}>{t}</span>
            </Card>
          ))}
        </div>
      </>
    ),
  },
  { id: "process", ...sec("problem"), surface: "paper", steps: 1, render: () => <Process /> },

  /* Research */
  { id: "research", ...sec("research"), surface: "mint", render: () => <Title lines={["Research"]} /> },
  {
    id: "methods",
    ...sec("research"),
    surface: "paper",
    render: () => (
      <Row top={200}>
        {[
          ["Competitor analysis", "Adopted trusted AI patterns for technical investigations and solutions."],
          ["Secondary research", "Research papers on cognitive load in chatbot responses and AI design playbooks."],
          ["Usability testing", "Our goal: test with at least 5 technicians and, if possible, observe them in context."],
        ].map(([t, d], i) => (
          <Card key={t} title={t} glyph item={i} style={{ minHeight: 320 }}>
            {d}
          </Card>
        ))}
      </Row>
    ),
  },
  {
    id: "participants",
    ...sec("research"),
    surface: "paper",
    render: () => (
      <>
        <Row top={170}>
          <Card title="Participants" item={0} style={{ minHeight: 200 }}>
            9 HVAC technicians and data centre operators
          </Card>
          <Card title="Recruitment" item={1} style={{ minHeight: 200 }}>
            Linkedin, Reddit, calling Facebook ads
          </Card>
        </Row>
        <People style={{ left: 482, top: 470, color: "var(--teal)" }} />
      </>
    ),
  },
  { id: "criteria", ...sec("research"), surface: "paper", scene: "criteria", render: () => <Criteria table={false} /> },
  {
    id: "workflow",
    ...sec("research"),
    surface: "paper",
    scene: "criteria",
    steps: 5,
    render: () => <Criteria table />,
  },
  {
    id: "fdd-findings",
    ...sec("research"),
    surface: "paper",
    render: () => (
      <>
        <Rise layer={1} className="abs" style={{ left: X, top: 60 }}>
          <Screen style={{ width: 800, height: 600 }} radius={10} />
        </Rise>
        <div className="abs" style={{ left: 840, top: 70, width: 400, display: "grid", gap: 58 }}>
          {[
            "The chatbot lacked context. Users could not place it in their workflow.",
            "Users stalled at the first step.",
            "The purpose of this information was unclear.",
            "No clear action to take.",
            "Users still could not explain what the answer meant or why it mattered.",
          ].map((t, i) => (
            <Note key={t} text={t} item={i} width={280} />
          ))}
        </div>
      </>
    ),
  },

  /* Pivot */
  { id: "pivot", ...sec("pivot"), surface: "mint", render: () => <Title lines={["The pivot"]} /> },
  { id: "collage", ...sec("pivot"), surface: "paper", steps: 2, render: () => <Collage /> },
  {
    id: "hmw",
    ...sec("pivot"),
    surface: "paper",
    render: () => (
      <Lines
        lines={["How might we help a technician move from an alert", "to an informed next step?"]}
        token="quote"
        className="abs"
        style={{ left: X, top: 330 }}
      />
    ),
  },

  /* Solution */
  { id: "design", ...sec("solution"), surface: "mint", render: () => <Title lines={["Design"]} /> },
  {
    id: "principles",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Design principles"]} />
        <Row top={240} gap={24}>
          {["Task first, not chat first.", "Keep people in control.", "Progressive disclosure.", "Evidence over answers."].map((t, i) => (
            <Card key={t} glyph item={i} style={{ width: 240, minHeight: 260 }}>
              <span style={{ fontSize: 18, lineHeight: 1.4, display: "block" }}>{t}</span>
            </Card>
          ))}
        </Row>
      </>
    ),
  },
  {
    id: "co-design",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Co-design"]} />
        <Row top={250} gap={16}>
          {[
            ["Week 1", "Journey mapping and feature identification"],
            ["Week 2", "Crazy 8s on Wonder, ChatGPT and Google Stitch"],
            ["Week 2", "Review with Verdigris team to identify direction"],
            ["Week 3", "Design system using Claude Code + Figma"],
            ["Week 3", "React prototype on Vercel"],
            ["Week 4 + 5", "Iterate iterate iterate"],
          ].map(([t, s], i) => (
            <Step key={s} tag={t} text={s} item={i} width={186} />
          ))}
        </Row>
      </>
    ),
  },
  {
    id: "solution",
    ...sec("solution"),
    surface: "mint",
    render: () => (
      <Title
        lines={["Solution"]}
        sub={
          <a className="inline-link t-subtitle" href="https://verdigirs-prototype-bemi.vercel.app/" target="_blank" rel="noreferrer">
            verdigirs-prototype-bemi.vercel.app
          </a>
        }
      />
    ),
  },
  {
    id: "features",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Why these features?"]} />
        <div className="abs" style={{ left: X, top: 140, width: 1200 }}>
          <Table
            head={["Features", "Why include it?", "Basis"]}
            widths={[300, 600, 300]}
            rows={[
              ["Root cause + thinking", "Know the cause and check the evidence.", "Research need"],
              ["Recommended actions", "Turn the answer into a next step.", "Usability feedback"],
              ["Related issues", "Reuse fixes from similar incidents.", "Research + data"],
              ["Simulation", "Explore what a possible fix could change.", "Prototype experiment"],
              ["Log", "Keep a record for follow-up and handoff.", "Supports handoff"],
              ["Handoff drafts", "Tailor updates for different stakeholders.", "Workflow + Slack"],
            ]}
          />
        </div>
      </>
    ),
  },
  {
    id: "concepts",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Concept iterations"]} />
        {["Still too open-ended and unpredictable.", "A separate tool missed the business goals."].map((t, i) => (
          <Rise key={t} layer={2} item={i} className="abs" style={{ left: X + i * 620, top: 140, width: 580 }}>
            <Screen style={{ height: 380 }} radius={10} />
            <p className="t-label" style={{ marginTop: 16 }}>
              {t}
            </p>
          </Rise>
        ))}
      </>
    ),
  },
  { id: "iterations-1", ...sec("solution"), surface: "paper", scene: "iterations", render: () => <Iterations v={0} /> },
  { id: "iterations-2", ...sec("solution"), surface: "paper", scene: "iterations", render: () => <Iterations v={1} /> },
  { id: "iterations-3", ...sec("solution"), surface: "paper", scene: "iterations", render: () => <Iterations v={2} /> },
  {
    id: "design-system",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Design system : 24 components", "including loading states"]} />
        <Rise layer={2} className="abs" style={{ left: X, top: 190 }}>
          <Screen style={{ width: 1200, height: 340 }} radius={12} />
        </Rise>
      </>
    ),
  },
  {
    id: "where-ai",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Where AI belongs"]} />
        <div className="abs" style={{ left: X, top: 140, width: 1200 }}>
          <Table
            head={["Capability", "AI role", "Human role", "Technology"]}
            widths={[280, 280, 320, 320]}
            rows={[
              ["Root cause analysis", "AI-assisted diagnosis", "Check reasoning and evidence", "Past-event and sensor analysis*"],
              ["Next steps", "AI-assisted next steps", "Evaluate options; approve each action", "Ranked suggestions; optional simulation*"],
              ["Scheduling", "Not specified", "Role not documented", "Existing CMS"],
              ["Related incidents", "AI-assisted answers", "Review related events in context", "Related events via @Signals Assistant*"],
              ["Logs & handoffs", "AI-written summaries", "Review and share with teammates", "Incident summaries; team-channel Q&A*"],
            ]}
          />
        </div>
      </>
    ),
  },
  {
    id: "trade-offs",
    ...sec("solution"),
    surface: "paper",
    render: () => (
      <>
        <Heading lines={["Trade-offs"]} />
        <Row top={230}>
          {[
            ["Open chat vs. guided AI", "Flexibility vs. usability"],
            ["AI advice vs. human decisions", "Automation vs. trust and control"],
            ["Full scope vs. one critical workflow", "Validate the core flow before exploring voice and other modalities."],
          ].map(([t, d], i) => (
            <Card key={t} title={t} item={i} style={{ width: 330, minHeight: 260 }}>
              {d}
            </Card>
          ))}
        </Row>
      </>
    ),
  },
  { id: "usability-map", ...sec("solution"), surface: "paper", scene: "usability", render: () => <Usability results={false} /> },
  { id: "usability-results", ...sec("solution"), surface: "paper", scene: "usability", render: () => <Usability results /> },

  /* Learnings */
  { id: "learnings", ...sec("learnings"), surface: "mint", render: () => <Title lines={["Learnings and", "next steps"]} /> },
  {
    id: "next",
    ...sec("learnings"),
    surface: "paper",
    render: () => (
      <Split heading="What I would do next" items={["Test during real alerts.", "Design for failure and recovery.", "Learn from usage data."]} />
    ),
  },
  {
    id: "learned",
    ...sec("learnings"),
    surface: "paper",
    render: () => (
      <Split
        heading="What I learned"
        items={[
          "AI doesn’t always need a conversation.",
          "The best interface fits the user’s workflow.",
          "Research should clarify direction, not just design.",
        ]}
      />
    ),
  },
  { id: "thanks", chapter: "case", surface: "mint", render: () => <Title lines={["Thank you for listening!"]} /> },
];

