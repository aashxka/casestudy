<!--
Presenter notes, one section per slide: "## <slide name> · <what's on it>".
Slide names are the ones in the presenter's top bar ("Figma 165"): the intro and
Verdigris keep their old frame names; user goals / pains and Elastic Path use her
new Figma frame numbers (file "Untitled", 2026-11-29). In deck order.
Write freely under a heading:
  - bullet        → a talking point (wrap key words in **bold**)
  [cue]           → a private cue, shown muted
  → line          → the hand-off to the next slide
  ⏱ 30 s          → rough time on this slide (Elastic Path adds the running
                    total of its 12-minute talk: ⏱ 25 s · 1:20 elapsed)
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
- Imagine you’re on shift at a data centre and an alert comes in about the backup power system. You need to decide what to check and whether to escalate it. Verdigris had built a chatbot to help. Our project started by watching what happened when technicians actually tried to use it.

## 15 · Role and team
⏱ 20 s
- I worked on this for three months with three other master’s students. I helped recruit participants and run usability sessions. As the project grew, I took on the product design and built the working prototype in React. We worked remotely with Verdigris’s CTO, Head of Product and a developer.

## 9 · Context
- Let me put you in the technician’s shoes for a minute.

## 16 · Company, users, scope
⏱ 25 s
- Verdigris monitors electrical equipment in buildings like data centres. A technician might be responsible for a whole facility. When equipment behaves unusually, they have to work out what changed, how urgent it is and what they can safely do next.

## 17 · Impact
- The work helped shape the product pivot. The assistant went into founder’s beta with existing customers, and I contributed 24 components to the design system. To explain how we got there, I want to show you what a technician saw at the start.

## 18 · Problem space
[Advance to the original chatbot.]

## 20 · The original chatbot (FDD Copilot)
⏱ 15 s
- This is the first version. You could ask a question about your equipment and get back an explanation. On paper, that sounded like a good way to make dense equipment data easier to use.

## 19 · Quote: Jimit Shah, Head of Product
⏱ 20 s
- When we spoke to Jimit, the Head of Product, he put it in terms of the technician’s actual job. They want to keep the building running efficiently. Working through charts is one of the things they have to do to get there.

## 21 · Business goals
⏱ 25 s
- Verdigris wanted to help customers resolve faults faster and give them a reason to adopt the AI. For the study, we turned that into something we could observe. After reading the answer, could someone check where it came from and decide what to do?

## 22 · Process
- Our original plan was to test the chatbot and hand back usability recommendations.

## 79 · Competitor analysis
⏱ 20 s (79–81)
- I started by looking at how other tools helped people investigate an issue. I paid attention to what they showed first and how someone got from the issue to the evidence.

## 80 · Secondary research
- We also looked at research on cognitive load and AI interaction patterns. That gave us a few ideas about what might be making the responses harder to use.

## 81 · Usability testing
- Then we put the chatbot in front of people who troubleshoot equipment. I wanted to see what they did when they had a real task to work through.

## 83 · Criteria and results (plays by itself)
⏱ 40 s — plays by itself, keep talking
- We tested with nine people across HVAC and data-centre operations. Eight struggled to scan the response well enough to act. All nine wanted the next step spelled out and asked where the answer came from. That was the moment we started questioning how much of the investigation the chatbot was leaving to the technician.
[Keep speaking as the results animate.]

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
- They had an explanation on screen. They still had to work out what evidence backed it up and what they should check first. That gap kept coming up across the sessions.

## 85 · The chatbot didn't fit their workflow.
⏱ 15 s
- I went in expecting to recommend changes to the chatbot. After the sessions, I wanted to revisit how the investigation started.

## 39 · The chatbot, annotated
⏱ 25 s
- Here’s what we were asking someone to do. Leave the alert, turn an equipment problem into a prompt, read the response, then bring it all back to the original issue. Every one of those steps happened while they were trying to figure out what was wrong.

## 41 · Criteria and results
- I went back to the alert. Verdigris already knew which piece of equipment was involved and what had triggered the alert. Could we carry that context into the investigation and give the technician somewhere concrete to begin?

## 42 · How other tools do it
⏱ 10 s
- I looked at Datadog, Rootly and AWS. The pattern I took from them was the short distance between an issue, its evidence and the next action.

## 43 · AI UX patterns
⏱ 10 s
- That also changed how I thought about chat. It made sense for follow-up questions once someone had a starting point and knew what they wanted to ask.

## 44 · How might we
⏱ 25 s
- So I brought the team a different question. How could we help someone go from an alert to an informed next step inside the workflow they already use? I proposed an assistant that starts with the alert and organizes the investigation around possible causes, evidence and next steps.

## 23 · Process, with the pivot
- That changed the scope. We took the idea into co-design with Verdigris, and I developed it into a working prototype we could put back in front of technicians.

## 45 · Design
[Advance to the design principles.]

## 46 · Design principles
⏱ 25 s
- I wanted the first view to give a technician a place to start without asking them to read everything. The evidence needed to be close enough to check, and the technician needed to decide what to do with it.

## 47 · Co-design
⏱ 30 s
- We brought an empty journey map into co-design because we needed people who knew the domain to show us what happened between receiving an alert and closing it. I shared where people got stuck in testing and used the map to discuss where the assistant could help.

## 163 · User goals
⏱ 20 s
- The investigation continues after someone finds a possible cause. They have to choose a response, act on it and tell the next person what’s been done and what’s still open.

## 164 · User pains
⏱ 20 s
- That last part can be difficult when the data is spread out or someone has to find out how the same issue was handled last time. I used those moments to decide what to build into the prototype. Let me show you one investigation.

## 48 · Prototype — live demo
⏱ 3 min 45 s — live demo
[Open Prototype. Choose the critical UPS alert, then Investigate with AI.]
- I’m the technician on shift, and I’ve just opened an alert about our backup power system. The assistant already has the alert context, so I can start with a few possible causes.
[Open a cause and show its evidence.]
- Before I follow this suggestion, I want to know why it’s here. I can open the evidence from the card and see what supports that cause.
[Explore one simulation and show the recommended action.]
- If I’m considering this next step, I can explore a scenario first. These numbers are examples for the demo. The technician decides what action to take on the equipment.
[Open Related issues, then Log. Preview Handoff.]
- I can look at what happened the last time a similar alert came in. If my shift ends here, I can review a draft for the next technician with what I checked and what’s still open.
[Point out chat for follow-up questions, then choose Go back to slides.]

## 61 · Where AI belongs
⏱ 30 s
- I used AI for the parts where it could help pull information together. It can suggest a cause, surface supporting data and draft a handoff. Permissions and alert thresholds can stay rule-based. This prototype let us test how people worked through the investigation. Measuring diagnostic accuracy would take a separate study.

## 62 · Trade-offs
⏱ 30 s
- The trade-off was how much structure to give the technician. A small set of possible causes gets them started, and chat gives them space to follow a different lead. I kept the first view short and kept the evidence close so someone could question a suggestion before acting.

## 50 · Concept iterations
⏱ 30 s
- We tried a chatbot with more context first, but the technician still had to decide what to ask. We also explored a separate app for alerts, which added a place to go during an investigation. Putting the assistant inside the alert let us carry the context forward and give people a more concrete starting point.

## 51 · Design iterations
⏱ 25 s
- My early screens showed too much at once. I pulled the suggested cause and its supporting evidence closer together, then moved the deeper explanation behind a disclosure. Building in React let me feel what it was like to go back and forth between those views. I added 24 components to support the redesign, including loading states.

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
- We took the redesigned journey back into testing. I wanted to see if someone could connect a possible cause to its evidence and find something they could do next on their own.

## 64 · Results: 3 of 3
⏱ 35 s
- All three follow-up participants found the intended cause, trusted the evidence they saw and identified a next step independently. Their confidence in taking that step still varied. That gave me a much more specific question for another round. What would someone need to see before they felt comfortable acting?

## 65 · Learnings and next steps
[Advance to next steps.]

## 66 · What I would do next
⏱ 30 s
- I’d test scenarios where the data is incomplete or the right cause is missing from the suggestions. I’d look at time to a verified diagnosis, whether the next action was appropriate and whether the next shift could pick up the handoff. I’d also watch when someone reaches for chat, because that could show where the guided steps stop helping.

## 67 · What I learned
⏱ 30 s
- I started this project asking why people struggled to read the chatbot’s answers. I came out asking what someone needed in order to make a decision about a piece of equipment. That changed where we put the assistant, what we showed first and what we tested. If I did it again, I’d test the point where someone commits to a next step much earlier.

## 68 · Thank you for listening!
- Thanks, Rebecca and Terence. I’m happy to go back into the prototype or talk through how I worked with the team to change the direction of the project.
[Pause for questions.]

## 165 · Improved product creation workflow
⏱ 20 s · 0:20 elapsed
- So this project is from my time at **Elastic Path**. It’s essentially a redesign of one of the most heavily used surfaces on our platform, the **product creation experience**.
- What’s interesting about it is that it started off as a **very small UI fix** and ended up becoming a much bigger redesign.

## 166 · Role and team
⏱ 10 s · 0:30 elapsed
- For this project, I was the **end-to-end researcher and designer**, embedded in a team of developers, a tech lead and a product manager.

## 167 · Context
[Click straight on.]

## 168 · Company
⏱ 25 s · 0:55 elapsed
- Just for a little bit of context, Elastic Path is an **e-commerce platform**. Our primary users are **merchandisers**, who set up and manage the products you and I buy on websites.
- Some of our customers were Breville, Pokémon GO, T-Mobile and the parent company of UGG.

## 169 · The problem(s)
[Click straight on.]

## 170 · Live on the platform, missing from the storefront
⏱ 25 s · 1:20 elapsed
- In January, we started seeing a **huge uptick in support tickets**. Customers were saying their products weren’t showing up on their websites, even though they’d made them live on our platform.
- And it was really puzzling, because when you looked at the UI, the product was **clearly marked as live**.

## 171 · Missing products cost sales
⏱ 20 s · 1:40 elapsed
- What we eventually figured out was that the **toggle could be turned on** whether or not the product actually met the backend requirements to be sold. So it was both a frontend and a backend issue.
- Our director of design brought this to me, and the ask was essentially to **fix this toggle**.

## 177 · Research
⏱ 20 s · 2:00 elapsed
- But when I started looking through our support tickets, I found a **huge backlog of complaints** about the entire product creation process.
- This was a legacy UI that had been in the backlog to be revamped for quite some time. Fixing the toggle would just have been a **Band-Aid** on a much bigger problem.

## 172 · Research: merchandisers, PostHog, competitors
⏱ 60 s · 3:00 elapsed
- My PM was on board with exploring this further. We went through **PostHog recordings**, looking at rage clicks and how people actually interacted with the form.
- We used those observations to prepare questions for **calls with our merchandisers**. I also looked beyond our direct competitors, at other products with complex create, read, update and delete workflows.
- And when we actually spoke to merchandisers, they **absolutely hated this surface**. It wasn’t a flow they went through once and never came back to. It was what they came into work and looked at **every single day**.
- That’s when I realized that beyond the money our customers were losing, this was genuinely a **quality-of-life issue** for the merchandisers themselves.

## 173 · Research: engineering, support, sales
⏱ 35 s · 3:35 elapsed
- Because this UI predated me, I also spoke to people across the company, especially **sales and developers**.
- Sales said one of their biggest points of friction when demoing was how **unintuitive and dated** the UI was. We were losing customers to competitors who sometimes had fewer capabilities than we did, but whose products were just easier to use and looked more modern.

## 174 · The cost of the legacy experience
⏱ 15 s · 3:50 elapsed
- So at this point, I was looking at **three different problems**: a quality-of-life issue for our users, a **revenue** issue for our existing customers, and an **acquisition** issue for us as a business.

## 178 · Roadmap alignment
⏱ 10 s · 4:00 elapsed
- So my PM and I pitched a complete redesign to our team, and initially everyone was on board.

## 175 · Getting it prioritized
⏱ 60 s · 5:00 elapsed
- But as we scoped it, what seemed like mostly frontend work actually needed quite a bit of **backend lifting**. We wanted the live status to reflect the real state of the product, rethink how saving worked, introduce new indicators and restructure the navigation.
- That’s where we got a lot of **pushback**. Our developers already had a huge backlog, and even with all our research, it wasn’t enough to get this prioritized.
- So we had to figure out who else could help us make the case. Our **CXO** was leading the company’s product-led growth efforts, and acquiring new customers was a major priority for him.
- We brought it to him, framed around what we’d learned from our customers and from sales, and after a fair amount of back and forth, the redesign **made it onto the roadmap**.

## 179 · Users
⏱ 10 s · 5:10 elapsed
- One of the interesting challenges coming out of the research was that we were designing for **two very different types of users**.

## 180 · Two ways of working
⏱ 35 s · 5:45 elapsed
- Most of our existing customers were **large enterprises**, where merchandising was highly specialized. One group of people dealt with product information, another with pricing, and so on.
- But with our shift towards product-led growth, we were also targeting **smaller companies**, where one person might handle that entire lifecycle.
- So one needed **coordination and visibility** across a team, while the other just needed to get through the whole process **quickly and reliably**.

## 181 · The same frustrations
⏱ 35 s · 6:20 elapsed
- But even though their workflows were very different, their **underlying pain points** were almost identical.
- Both felt the process was **inefficient**. There was very little **trust** in the system: people were afraid of losing their work or making irreversible mistakes.
- And neither had a reliable way of knowing whether the product they’d spent all this time setting up was actually **ready to be sold**.

## 182 · Design
[Click straight on.]

## 183 · How might we
⏱ 20 s · 6:40 elapsed
- So the job to be done was actually quite simple. Merchandisers needed a **fast and reliable** way to prepare and launch products without disrupting revenue.

## 184 · Design principles
⏱ 30 s · 7:10 elapsed
- That gave me three things I wanted to be very intentional about. One, cater to both the **specialist and the generalist**. Two, **build trust into the process**, rather than expecting users to just trust the system. And three, keep it **flexible** enough for different team structures and ways of working.
- I didn’t want to optimize for one type of customer at the expense of the other.

## 185 · Product-led growth
⏱ 35 s · 7:45 elapsed
- The first thing I looked at was somebody coming into this platform for the **very first time**.
- We didn’t really have onboarding patterns at the time; we largely relied on instructional content. So I introduced a **small onboarding experience** to help users understand what they could create before throwing them into a fairly complex form.
- That mattered even more because of the company’s shift towards **product-led growth**.

## 186 · New form and navigation layout
⏱ 45 s · 8:30 elapsed
- Next was the actual **architecture of the form**. The legacy experience didn’t follow how merchandisers worked. So rather than organizing the navigation around how the system was structured, I grouped it around **how teams actually organized themselves**.
- You have your core product information, then pricing, and then how the product is categorized and sold.
- That works for both types of users. A **specialist** can go straight into the area they own, and a **generalist** has a logical structure to work through without being forced into a linear process.
[If asked why not a step-by-step wizard: it gives a first-timer a sequence, but makes a pricing specialist step through someone else’s work.]

## 187 · Making the system trustworthy
⏱ 40 s · 9:10 elapsed
- And coming back to the problem that started this whole project, I wanted to make sure we weren’t **just fixing the toggle**.
- We gave users a much clearer understanding of the **state of their product**. If it wasn’t ready to be sold, why not? And what could they actually do to make it ready?
- That thinking went beyond the status itself, to the form, the indicators and how we communicated the state of their work throughout the process.
- The idea was to make the system **predictable**, rather than making the user figure it out.

## 188 · Prototype
⏱ 60 s · 10:10 elapsed
- I’ll just quickly walk you through what this experience actually looks like.
[Open Prototype. Start as a new merchandiser: Create your first product, then choose **Product** (Bundle is the other option).]
[Click Name, then any other field: the required info fills in. Move between sections from the left nav.]
[Point at the autosave pill: "All changes saved". No Save button to forget.]
[Try to go Live: it’s greyed. Hover the catalog pill: it says what’s missing, a price book.]
[Click "Price book", assign one on Pricing. Live opens up; set it to Live and the pill turns ready.]
- So at every point in this experience, the user knows **where they are**, what’s happening with their product and **what they need to do** to actually get it to market.
[Don’t narrate every click; stop on the moments the old form got wrong. Use Go back to slides to return.]

## 189 · Outcomes and impact
⏱ 30 s · 10:40 elapsed
- In the six months following the redesign, we saw a **57% reduction in support tickets**.
- We also saw improvements in task completion and user satisfaction: a **100% completion rate**, the task took **33% less time**, and our SUS score went from **64.3 to 88.5**.

## 190 · The foundation for the platform
⏱ 30 s · 11:10 elapsed
- Something particularly exciting for me, given those first conversations with sales, was that the redesign helped them secure **four new customers**.
- Beyond the immediate outcomes, I’d been quite intentional about building the form and its components in a **reusable** way. Those patterns were adopted across the platform and became part of the **foundation for its wider redesign**.

## 192 · Biggest learning
⏱ 20 s · 11:30 elapsed
- What I really enjoyed about this project was how much the role of design extended **beyond the actual interface**.
- We started with a request to fix a toggle. But by understanding what was happening with our users, our customers and the business, we found a **much bigger opportunity** and actually did something about it.

## 191 · What I would have done next
⏱ 10 s · 11:40 elapsed
- Next, I’d have made the system feel **truly flexible**, which would have needed considerable engineering support.
- And ultimately, we made an experience people had to use **every day** a little bit better.

## 193 · Thank you for listening!
- Thanks, Rebecca and Terence. I’m happy to walk back through the demo or talk more about how my PM and I got the redesign prioritized.
[Pause for questions.]
