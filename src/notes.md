<!--
Presenter notes, one section per slide: "## <slide name> · <what's on it>".
Slide names are the ones in the presenter's top bar ("Figma 165"): the intro and
Verdigris keep their old frame names; user goals / pains and Elastic Path use her
new Figma frame numbers (file "Untitled", 2026-11-29). In deck order.
Write freely under a heading:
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

## 2 · I'm Aashika. + timeline
⏱ 45 s
- I'm Aashika, a **product designer** — about **three years** across research and design. Lately I've added **vibe coding and motion** to my toolkit.
[The timeline comes in by itself, just after "I'm Aashika."]
- Just finished my **master's in Human-Centered Design & Engineering at UW**.
- **Capstone with Sound Transit** — information architecture for **LLM-based search**.
- During grad school, **design apprentice at Verdigris** — that's today's case study.
- Before that, **two and a half years at Elastic Path**, an enterprise e-commerce platform — I owned the **design system** and redesigned workflows.

## 4 · How and why design?
⏱ 25 s
- I came to design through **sociology** and **photography**.
- I love **technology and simplicity** — making technology **usable**.
- Working with **creative and logical thinkers** challenges me the most — that's where I have the most fun.
[Add your own story for the three drawings.]

## 13 · Outside of design
⏱ 25 s
- I **personalize gadgets with vibe coding** — turned my Kindle into a desk assistant, made my TV interface cleaner.
- I **cook and bake** — that's a croissant I made.
- And I've been training **Brazilian jiu-jitsu** for two years.
→ So that's a little about me.

## 14 · Case studies
- Two case studies: an **investigative AI assistant for operations technicians**, and a **product creation workflow** at Elastic Path.
- I'll start with the first; happy to walk through the second too.
[Click a card — it opens that case study. Each one ends on Thank you, and the next click comes back here.]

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

## 20 · The original chatbot (FDD Copilot)
⏱ 15 s
- Verdigris had prototyped an **AI chatbot** to make technicians' workflows easier — this is it: ask about the equipment, get an explanation back.
→ Here's how their Head of Product framed the need.

## 19 · Quote: Jimit Shah, Head of Product
⏱ 20 s
- His framing: technicians don't want to analyse charts — **they want the building to run efficiently**.

## 21 · Business goals
⏱ 25 s
- Verdigris wanted **faster fault resolution**, **differentiation**, **more adoption**, and AI customers could **trust**.
- So we asked: can the chatbot support **day-to-day work**? Can technicians **understand** the response, **check its source**, and **take a next step**?

## 22 · Process
- The original plan: **test the chatbot** and hand over **usability recommendations**.

## 79 · Competitor analysis
⏱ 20 s (79–81)
- For research we combined three things. First, how **other tools support investigations** — directions to explore.

## 80 · Secondary research
- Then **secondary research** — cognitive load in chatbot responses and AI design playbooks.

## 81 · Usability testing
- And **usability testing**, to see where people actually got stuck.
- We still had to work out what made sense for someone **troubleshooting physical equipment**.
[Next click shows the results, then a short run plays by itself (~3 s): the participants walk off. Keep talking over it.]

## 83 · Criteria and results (plays by itself)
⏱ 40 s — plays by itself, keep talking
- We tested with **nine participants** across HVAC and data-centre operations, recruited through LinkedIn, Reddit and Facebook ads. I helped with **recruitment and testing**.
- Our criteria: know **where to start**, understand a **next step**, **check the evidence**, **recover** when unsure.
- The chatbot **fell short across all of them**. **8 of 9** couldn't scan the response well enough to act. **All 9** wanted the next step named and asked **where the answer came from**.
[Don't read every row. Have the task and participant breakdown ready if asked.]

## 83.1
= 83

## 83.2
= 83

## 83.3
= 83

## 83.4
= 83

## 83.5
= 83

## 83.6
= 83

## 83.7
= 83

## 83.8
= 83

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

## 41 · Criteria and results
- So I questioned the **starting point**.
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

## 23 · Process, with the pivot
- That changed the plan: there was a **bigger interaction problem** to explore.
- We added the **pivot and co-design**, and expanded the scope to **product design and prototyping**.
→ Into design.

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

## 163 · User goals
⏱ 20 s
- What came out of co-design, starting with what technicians are trying to do:
- **Quickly identify the root cause** of an issue, **figure out a course of action**, **perform an action expecting success**, and **communicate** what's been done and what's pending.
[Next click lights up user pains.]

## 164 · User pains
⏱ 20 s
- And what gets in the way:
- **Deciphering what the data means** is cumbersome.
- In a large building or data centre, **identifying the right course of action** isn't easy.
- Figuring out whether the **same issue was resolved before**, and **handoff**, are tricky.
→ That's what the prototype is built around.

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

## 50 · Concept iterations
⏱ 30 s
- From co-design: we moved away from a **contextual chatbot** — still too **open-ended**.
- And from a **standalone alert app** — it **pulled the investigation out of the workflow** and missed the business goals.
- We landed on an **assistant inside the alert**, with more structure.

## 51 · Design iterations
⏱ 25 s
- The first directions showed how easily this becomes **another wall of information**.
- I worked back from what the technician needs **first** — less content, detail on demand.
- Using their design system still meant decisions about **hierarchy** — what you notice first, how close the **evidence sits to the claim**. I added **24 components**, including **loading states**, and building in **React** let me judge the flow, not just static screens.
[Point to the difference in hierarchy and density.]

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

## 68 · Thank you for listening!
- Thank you, Rebecca and Terence.
- Happy to go deeper on the **pivot**, the **interaction decisions**, or how I **used AI to design and build** the prototype.
[Pause — let them choose. The next click goes back to the case-study cards.]

## 165 · Improved product creation workflow
⏱ 15 s
- My second case study is from **Elastic Path**, a B2B e-commerce platform where merchandisers create products and publish them to storefronts.
- **Redesigning a core merchandising flow** for speed, reliability and growth — and it **shipped**.

## 166 · Role and team
⏱ 15 s
- I was the **end-to-end UX researcher and designer**.
- I worked with a **product manager, developers and a tech lead**, over about **three months**.

## 167 · Context
- How this project started.

## 168 · Company
⏱ 15 s
- Elastic Path is an **enterprise e-commerce platform** — merchandisers build and manage digital storefronts.
- Customers include brands like **T-Mobile, UGG, Pokémon and Breville**.

## 169 · The problem(s)
[Divider — advance.]

## 170 · Live on the platform, missing from the storefront
⏱ 25 s
- I kept seeing the **same support tickets in Slack**: a product was marked **Live** on the platform, but it **wasn't showing up** on the merchant's storefront.
- The **root cause**: the UI gave **false confidence** — backend state and the status indicators were out of sync.

## 171 · Missing products cost sales
⏱ 15 s
- A product that looks live but isn't there is **lost revenue** for the merchant.
- Old **Jira tickets** showed it had been backlogged several times.

## 177 · Research
[Divider — advance.]

## 172 · Research: merchandisers, PostHog, competitors
⏱ 25 s
- **Interviews with merchandisers**, including **5 contextual inquiries** over Zoom.
- **50+ session replays** in PostHog to see where people got stuck.
- **Competitive analysis** of Shopify, Salesforce, Commerce Tools and Wix.

## 173 · Research: engineering, support, sales
⏱ 20 s
- **Engineering interviews** with the technical partners — the UI predated me.
- **Support tickets**, and **sales interviews**: sales was **losing demos** to competitors with cleaner, more modern interfaces.

## 174 · The cost of the legacy experience
⏱ 25 s
- For **merchandisers**, inefficient workflows were a **quality-of-life and trust** issue.
- For **existing customers**, products that weren't available meant **missed sales**.
- For **Elastic Path**, we were **losing prospective customers** to competitors.

## 178 · Roadmap alignment
[Divider — advance.]

## 175 · Getting it prioritized
⏱ 30 s
- The challenge wasn't just designing it — it was **getting it on the roadmap**.
- I brought the **research and evidence**, worked through **engineering pushback**, and aligned the **CXOs** — and product **prioritized it for the next quarter**.
- It was timely: the company was modernizing the UI as part of a **product-led growth rebrand**.

## 179 · Users
[Divider — advance.]

## 180 · Two ways of working
⏱ 20 s
- **Small businesses**: one person handles the whole lifecycle — orders, pricing, cataloging.
- **Enterprises**: specialized roles for each part.

## 181 · The same frustrations
⏱ 20 s
- Different workflows, **the same pain points**: creating products was **slow**, people **feared losing work** or making irreversible mistakes, and there was **no way to tell whether a product was ready to sell**.

## 182 · Design
[Divider — advance.]

## 183 · How might we
⏱ 15 s
- **How might we help merchandisers get products to market faster, with confidence?**

## 184 · Design principles
⏱ 20 s
- **Accommodate different mindsets** — generalists and specialists.
- **Build trust into the process.**
- **Keep workflows flexible and clear.**

## 185 · Product-led growth
⏱ 20 s
- Onboarding that gets a new user to their **first product** quickly: one question — what are you creating — then straight into the form.

## 186 · New form and navigation layout
⏱ 25 s
- Navigation **grouped by type of work**, the way teams actually split it — one progressive structure for **generalists and specialists**.
- The form follows the **real merchandiser workflow**, with clearer hierarchy and required fields.

## 187 · Making the system trustworthy
⏱ 25 s
- The goal: making product status **impossible to miss** — is this product live or not?
- The **Live / Draft** status sits at the top; **"Not catalog ready"** says what's missing, and **"Ready to appear in a catalog"** confirms it.

## 188 · Prototype
[Click "Prototype" — it opens the live prototype full screen. "Go back to slides" is bottom-left.]
[Walk one product: create it → onboarding → the form. Point at the status and what's still missing.]

## 189 · Outcomes and impact
⏱ 30 s
- It **shipped**, with **57% fewer support tickets** — and in testing:
- **100% task completion**, **33% less time** to complete the task, and SUS went from **64.3 to 88.5**.

## 190 · The foundation for the platform
⏱ 15 s
- This redesign became the **foundation for the rest of the platform** — it helped win **4 new customers** and added **7 reusable components**.

## 192 · Biggest learning
⏱ 20 s
- Design systems are strongest when they **make complex workflows easier to trust**.
- The components were adopted across the platform because they solved a recurring problem: **progress, risk and readiness** in complex workflows.

## 191 · What I would have done next
⏱ 15 s
- Make the system feel **truly flexible** — that would have needed considerable engineering support.

## 193 · Thank you for listening!
- Thank you, Rebecca and Terence.
- Happy to go deeper on **getting it prioritized**, the **status design**, or the **design system**.
[The next click goes back to the case-study cards.]
