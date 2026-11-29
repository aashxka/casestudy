<!--
Presenter notes, one section per slide: "## <Figma frame> · <what's on it>".
Adapted from the "doordash" Figma Slides notes (17-minute rehearsal plan) to
this deck's order. Write freely under a heading:
  - bullet        → a talking point (wrap key words in **bold**)
  [cue]           → a private cue, shown muted
  → line          → the hand-off to the next slide
  ⏱ 30 s          → rough time on this slide
  = 82            → same notes as slide 82
Notes typed in the presenter view save in that browser; "Copy all notes"
there gives you this file back with your edits.
-->

## 1 · Hi, Rebecca and Terence!
⏱ 15 s
- Hi Rebecca, hi Terence — thanks for having me.
[Aim for ~17 min. Intro under 90 s, research reveals brief, demo under 4 min.]

## 2 · I'm Aashika.
- I'm Aashika, a **product designer**.
- About **three years** across research and design.
- Lately I've been adding **vibe coding and motion** to my toolkit.
→ A quick look at how I got here.

## 3 · Timeline: UW, Sound Transit, Verdigris, Elastic Path
⏱ 45 s
- Just finished my **master's in Human-Centered Design & Engineering at UW**.
- **Capstone with Sound Transit** — information architecture for **LLM-based search**.
- During grad school, **design apprentice at Verdigris** — that's today's case study.
- Before that, **two and a half years at Elastic Path**, an enterprise e-commerce platform — I owned the **design system** and redesigned workflows.

## 4 · How design: Sociology, Photography
- I came to design through **sociology** and **photography**.
[Add your own story — the old deck had no notes for this slide.]

## 12 · Why design
- I love **technology and simplicity** — making technology **usable**.
- Working with **creative and logical thinkers** challenges me the most — that's where I have the most fun.

## 13 · Outside of design
⏱ 25 s
- I **personalize gadgets with vibe coding** — turned my Kindle into a desk assistant, made my TV interface cleaner.
- I **cook and bake** — that's a croissant I made.
- And I've been training **Brazilian jiu-jitsu** for two years.
→ So that's a little about me.

## 14 · Case studies
- Today I'll walk you through an **investigative AI assistant for operations technicians**.
- Happy to talk about the second one afterwards if it's useful.
[Click the first card — it opens the case study.]

## 7 · Chatbot to investigative AI
- The plan: a little **context**, what we **learned**, then the **pivot** and the **design** that came out of it.

## 15 · Role and team
⏱ 20 s
- A **three-month** project with **three other master's students**, who mostly focused on research.
- I contributed to **usability research** and owned **product design and React prototyping** as the scope grew.
- We worked remotely with the **CTO, Head of Product and a developer**.

## 9 · Context
- So, a little context on Verdigris first.

## 16 · Company, users, scope
⏱ 25 s
- Verdigris helps teams **monitor electrical equipment** — in places like data centres, a failure can **interrupt operations**.
- We focused on **technicians investigating equipment issues**.
- It started as a usability study and grew into **designing and building** the new assistant.

## 17 · Impact
- The work helped shape a **product pivot** — the assistant is now in **founder's beta** with existing customers.
- I added **24 new design-system components**.
→ But first, here's how we got there.

## 18 · Problem space
[Divider — advance.]

## 19 · Quote: Jimit Shah, Head of Product
⏱ 30 s
- The **Head of Product** came to us: they'd prototyped an **AI chatbot** to make technicians' workflows easier.
- His framing: technicians don't want to analyse charts — **they want the building to run efficiently**.

## 20 · The original chatbot (FDD Copilot)
- This was the **original chatbot** we tested: ask about the equipment, get an explanation back.
- Our question was what came next — could they **use that response to move the investigation forward?**

## 21 · Business goals
⏱ 20 s
- Verdigris wanted **faster fault resolution**, **differentiation**, **more adoption**, and AI customers could **trust**.

## 25 · Business goals + our question
- So we asked: can the chatbot support **day-to-day work**?
- Can they **understand** the response, **check its source**, and **take a next step**?

## 22 · Process
- The original plan: **test the chatbot** and hand over **usability recommendations**.

## 23 · Process, with the pivot
- Once we saw the findings, there was a **bigger interaction problem** to explore.
- We expanded the scope to **co-design, product design and prototyping**.
→ Here's what led to that decision.

## 24 · Research
[Divider — advance.]

## 79 · Competitor analysis
⏱ 20 s (79–81)
- We combined three things. First, how **other tools support investigations** — directions to explore.

## 80 · Secondary research
- Then **secondary research** — cognitive load in chatbot responses and AI design playbooks.

## 81 · Usability testing
- And **usability testing**, to see where people actually got stuck.
- We still had to work out what made sense for someone **troubleshooting physical equipment**.
[Next click starts a short run that plays by itself (~11 s). Keep talking over it.]

## 82 · Participants → criteria → results (plays by itself)
⏱ 40 s — plays by itself, keep talking
- We tested with **nine participants** across HVAC and data-centre operations. I helped with **recruitment and testing**.
- Our criteria: know **where to start**, understand a **next step**, **check the evidence**, **recover** when unsure.
- The chatbot **fell short across all of them**. **8 of 9** couldn't scan the response well enough to act. **All 9** wanted the next step named and asked **where the answer came from**.
[Don't read every row. Have the task and participant breakdown ready if asked.]

## 83
= 82

## 83.1
= 82

## 83.2
= 82

## 83.3
= 82

## 83.4
= 82

## 83.5
= 82

## 83.6
= 82

## 83.7
= 82

## 83.8
= 82

## 84 · What the results meant
- A small study, but a **clear pattern** and a direction to explore.
- The opportunity: make **interpretation easier** — what might be happening, what supports it, what to check next.

## 85 · The chatbot didn't fit their workflow.
⏱ 15 s
- We went in expecting to recommend **usability fixes**. The problems went **beyond the interface**.

## 39 · The chatbot, annotated
⏱ 25 s
- It asked technicians to **leave their workflow**, **work out a prompt**, and translate a long answer back into the equipment problem.
- Even with an explanation, they still had to figure out **what it meant and what to do**.

## 40 · The pivot
- So I questioned the **starting point**.

## 41 · Criteria and results
- The technician **already has an alert** and an equipment problem.
- The chatbot made them turn that into a **question**, then **interpret** the answer and bring it back.
- Shorter answers and better citations would help, but they **wouldn't close that gap**.

## 42 · How other tools do it
⏱ 10 s
- I looked at **Datadog, Rootly and AWS** — how they connect an **issue → evidence → next action**. That relationship is what I adapted.

## 43 · AI UX patterns
⏱ 10 s
- And **AI interface patterns** — which made me question whether using AI has to **start with a conversation**.
- There were other ways to bring the same capability **into the task**.

## 44 · How might we
⏱ 25 s
- That led to the pivot: **how might we help someone move from an alert to an informed next step — inside the workflow they already use?**
- Hypothesis: an assistant that has the **alert context**, organised around **causes, evidence and next steps**.

## 45 · Design
[Divider — advance.]

## 46 · Design principles
⏱ 25 s
- **Start with the task.** **Keep people in control.** **Don't show every detail at once.** **Make the evidence easy to check.**
- The balance: keep the first view **simple**, but give enough to **question the suggestion**.

## 47 · Co-design
⏱ 30 s
- We didn't know the domain well enough to design alone — so we brought the **hypothesis and an empty journey map** into co-design with people who knew the work.
- I showed where the chatbot fell short and proposed a **different interaction model**. Co-design let stakeholders **shape it with us** and built **agreement around the pivot**.

## 48 · Prototype — live demo
⏱ 3 min 45 s — live demo
[Click "Prototype" — it opens full screen. "Go back to slides" is bottom-left.]
[0:00 · Open the critical UPS alert → Investigate with AI]
- The chatbot made them work out what to ask. The new assistant **starts from the alert** they're already looking at — **causes, evidence, next steps**.
- This alert is about the **UPS — the backup power system**.
[0:45 · Possible-cause cards]
- Organised into **possible causes**: the suggestion, a short explanation, the supporting data. Still **hypotheses** — but a clearer place to start.
[1:10 · Show thinking → inspect the evidence → close]
- To check a suggestion I can go deeper. The first view stays **scannable** — an explanation alone **doesn't make the AI correct**.
[1:35 · One simulation + recommended actions]
- I can explore a next step and compare the scenario. The **percentages are prototype examples**, not validated predictions. **Nothing changes the equipment** automatically.
[2:15 · Related issues]
- Similar issues add context — **similar isn't the same cause**, but it's something else to check.
[2:40 · Log → preview Handoff (don't send)]
- The **log** keeps the investigation together. The **handoff** drafts a summary for the next shift, reviewed before it's shared.
[3:10 · Point to chat → Go back to slides]
- **Chat is still there** for follow-ups — just not the only way in. I also cut next steps down to **one recommendation**, alternatives on demand.
[If it stalls, explain the flow from the slides. Don't debug live.]

## 49 · Why these features?
⏱ 25 s
- I chose features around **one investigation**: understand what might be wrong → check the evidence → decide → carry the work forward.
- **Root causes, recommended actions, related issues.** **Log and handoff** for the next person. **Simulation** was exploratory.

## 50 · Concept iterations
⏱ 30 s
- From co-design: we moved away from a **contextual chatbot** — still too **open-ended**.
- And from a **standalone alert app** — it **pulled the investigation out of the workflow** and missed the business goals.
- We landed on an **assistant inside the alert**, with more structure.

## 51 · Design iterations
⏱ 15 s
- The first directions showed how easily this becomes **another wall of information**.
- I worked back from what the technician needs **first** — less content, detail on demand.
[Point to the difference in hierarchy and density.]

## 52 · Iteration feedback
⏱ 5 s
- Another step: I wanted **cause, evidence and next action** to feel connected.
[Optional — 5 s max.]

## 53 · Iterations — final design
⏱ 15 s
- These are the states I worked through — moving between **causes, evidence, actions and handoff**.
- Building it in **React** let me judge the flow, not just static screens.

## 54 · Investigate within the alert (hidden)
[Hidden slide.]

## 55 · Trace root causes to evidence (hidden)
[Hidden slide.]

## 56 · Keep technicians in control (hidden)
[Hidden slide.]

## 57 · Explore with chat and simulation (hidden)
[Hidden slide. Only if asked about simulation:]
- The question was whether comparing outcomes helps someone **evaluate a next step**.
- The percentages are **prototype examples**. In production they'd need validation, current data, equipment constraints, and a way to show **uncertainty**.

## 58 · Hand off with context (hidden)
[Hidden slide.]

## 59 · Track issues in one place (hidden)
[Hidden slide.]

## 60 · Design system: 24 components
⏱ 45 s
- **24 components**, including **loading states**, to keep the investigation consistent.
- A lot of the visual work was **hierarchy** — what you notice first, how close the **evidence sits to the claim**.
- Building with **Claude Code + React** let me evaluate **panel behaviour and transitions**, not just static screens.

## 61 · Where AI belongs
⏱ 30 s
- AI is useful for **bringing information together**, suggesting causes and drafting summaries — the technician still **checks the evidence and decides**.
- Permissions, thresholds and navigation **don't need an LLM**.
- The prototype shows the interaction — it **doesn't establish diagnostic accuracy**.
[The * on this slide has no footnote yet — be ready if asked.]

## 62 · Trade-offs
⏱ 30 s
- The main trade-off was **structure vs. flexibility**: a clearer starting point, but **chat kept** for follow-ups.
- **Detail on demand** keeps the first view light — but uncertainty still has to stay **visible**.
- In three months I focused on **one investigation journey**: evidence and next steps before expanding simulation.

## 63 · Usability test after redesign
⏱ 15 s
- Then we **tested the redesigned journey**: could people connect a possible cause to its **evidence** and work out a **next step** — not just whether they liked it.

## 64 · Results: 3 of 3
⏱ 35 s
- All **three** follow-up participants identified the root cause, trusted the evidence and found next steps **independently**.
- But **confidence in those steps varied** — understanding isn't the same as feeling ready to act.
- With three people it's a **promising signal, not proof**. The task had a defined correct cause; we **didn't validate the model**.

## 65 · Learnings and next steps
[Divider — advance.]

## 66 · What I would do next
⏱ 30 s
- Test **realistic scenarios** — missing data, or none of the suggested causes being right — in a controlled setting first. Test the **model**, not just the interface.
- Measure **time to a verified diagnosis**, appropriate next actions, and **handoff completeness**.
- Watch **where people fall back to chat**.

## 67 · What I learned
⏱ 30 s
- People can **understand an AI answer and still struggle to use it** — the **workflow** changes its value.
- Following that problem took this from a usability study to a **redesign and a working prototype**.
- Next time I'd test the move from **understanding → choosing an action** earlier.

## EP1 · Making product status impossible to miss
⏱ 15 s
- My second case study is from **Elastic Path**, a B2B e-commerce platform where merchandisers create products and publish them to storefronts.
- **2024, one quarter, shipped.**
→ My role.

## EP2 · Role and team
- I was the **sole UX researcher and designer**.
- I worked with a **product manager, developers and a tech lead**.

## EP3 · Context
- How this project started.

## EP4 · How this became a priority
⏱ 40 s
- I kept seeing the **same support tickets in Slack**: products weren't showing up on merchant storefronts, and that cost revenue.
- The **root cause**: the UI gave **false confidence**. Backend state and the status indicators were out of sync.
- Old **Jira tickets** showed it had been backlogged several times.
- I brought it to the design team, pitched it, and got product to **prioritize it for the next quarter**.

## EP5 · Why it was timely
- The company was modernizing the UI as part of a **PLG rebrand**.
- **Sales was losing demos** to competitors with cleaner, more modern interfaces.

## EP6 · Business goals
- Rapid customer value through **product-led growth**.
- A UI that **rivals competitors**.
- Make the **power of the software visible** to users and prospects.

## EP7 · Research

## EP8 · How I approached the problem
⏱ 40 s
- **Heuristic analysis** to rank issues by how critical they were.
- **50+ session replays** in PostHog to see where people got stuck.
- **Stakeholder interviews** with the technical partners: the UI predated me.
- **5 contextual inquiries** with customers over Zoom.
- **Competitive analysis** of Shopify, Salesforce, Commerce Tools and Wix.

## EP9 · Two types of merchandisers
- **Small companies**: one person handles the whole product lifecycle.
- **Larger companies**: specialized roles for product info, hierarchies and pricing.

## EP10 · The same pain points
- Different workflows, **the same pain points**: slow, **low trust**, and no way to tell whether a product was **actually live**.

## EP11 · Job to be done
- Merchandisers need a **fast, reliable** way to prepare and launch products, without disrupting revenue.

## EP12 · Design

## EP13 · Design challenge
- How might we help **all users** create products efficiently and **start selling** them quickly?

## EP14 · Design principles
- **Different mindsets**: generalists and specialists.
- **Trust** built into the process.
- **Flexibility**.

## EP15 · Problems with the legacy experience
[Point at the annotations on the screenshot.]
- It didn't follow the merchandiser workflow, and **status was misleading or easy to miss**.
- Nothing said whether a product would appear on the storefront, so products went out **incomplete or invisible**.

## EP16 · New navigation and IA
- Navigation **grouped by type of work**, the way teams actually split it.
- One progressive structure for **generalists and specialists**.

## EP17 · Status you can't miss
- The goal: make it **impossible to miss** whether a product is live.
- The **Live / Draft pill** is the most important status, so it sits at the top.
- **"Not ready for storefront"** explains itself on hover.

## EP18 · Form design decisions
- The form follows the **real merchandiser workflow**, with progressive disclosure for specialists.
- **Clearer hierarchy and required fields**; status and readiness are always present.

## EP19 · Outcomes

## EP20 · Outcomes
⏱ 30 s
- It **shipped**, with **57% fewer support tickets**.
- In testing: **100% task completion**, **33% faster**, and SUS went from **64.3 to 88.5**.
- It helped win **4 new customers** and added **7 reusable components**.

## EP21 · Reflection

## EP22 · What I would improve next time
[Add your points; the slide has a placeholder.]

## EP23 · Biggest learning
- Design systems are strongest when they **make complex workflows easier to trust**.
- Encoding **draft, ready and live** as product logic gave every team a shared language.
→ Thank you.

## 68 · Thank you for listening!
- Thank you, Rebecca and Terence.
- Happy to go deeper on the **pivot**, the **interaction decisions**, or how I **used AI to design and build** the prototype.
[Pause — let them choose.]
