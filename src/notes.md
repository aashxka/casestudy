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
⏱ 15 s
- This project started with a toggle. A merchandiser could mark a product Live, go to their storefront and find nothing there. I’ll walk through how that support issue led us to redesign the way people create and launch products.

## 166 · Role and team
⏱ 15 s
- I owned the research and design over three months, working with a PM, developers and a tech lead. My PM and I also worked together to get the redesign onto the roadmap.

## 167 · Context
- First, a little context on who used this every day.

## 168 · Company
⏱ 15 s
- Elastic Path powers commerce for brands like Breville and T-Mobile. The person using this screen is the merchandiser. They set up the product information, pricing and catalog placement behind what a shopper sees.

## 169 · The problem(s)
[Advance to the support issue.]

## 170 · Live on the platform, missing from the storefront
⏱ 25 s
- That January, our design director brought me a spike in support tickets. Merchandisers had checked the obvious thing. Their product said Live. The toggle accepted that choice even when the backend requirements hadn’t been met. From their side, the screen had just confirmed they were done.

## 171 · Missing products cost sales
⏱ 15 s
- Imagine finding out after a launch, when people are already shopping. The item they came for is missing. When I looked through older tickets, I found complaints about the surrounding form too. My PM and I wanted to see where people were getting stuck.

## 177 · Research
[Advance to how we investigated.]

## 172 · Research: merchandisers, PostHog, competitors
⏱ 25 s
- I reviewed more than 50 PostHog replays. Repeated clicks showed me where to look, and five contextual inquiries let me ask what people expected to happen. I also looked at how other commerce tools handled creating, editing and saving products.

## 173 · Research: engineering, support, sales
⏱ 20 s
- The interface predated me, so I asked engineering how the status worked and support what customers tried before contacting them. Sales gave us another angle. Prospects were struggling to follow a workflow they’d understood more quickly in competing products.

## 174 · The cost of the legacy experience
⏱ 25 s
- For merchandisers, this was a screen they came back to every morning. Having to double-check their work wore on them. A missing product meant missed sales for the merchant. And for our sales team, the same experience made the platform harder to demo.

## 178 · Roadmap alignment
- My PM and I had a case for a redesign. We still had to find room for it.

## 175 · Getting it prioritized
⏱ 30 s
- Once we scoped it with engineering, we could see that reliable status and saving depended on backend work, and the team already had a full backlog. My PM and I brought the customer research and sales feedback to the CXO leading product-led growth. We could show what customers were encountering in their first session. The team prioritized the redesign for the next quarter.

## 179 · Users
- Getting it prioritized raised a question about whose workflow we were designing for.

## 180 · Two ways of working
⏱ 20 s
- At an enterprise, one person might write the product details and hand it off to someone else for pricing. At a smaller merchant, the same person might do both jobs before lunch. I needed a flow that made sense end to end and let a specialist jump straight to their part.

## 181 · The same frustrations
⏱ 20 s
- Both groups described the same moment of uncertainty. After spending time on a product, they still had to ask whether it had saved and whether it was ready to sell.

## 182 · Design
[Advance to the design question.]

## 183 · How might we
⏱ 15 s
- I kept coming back to one question. How could we help someone get a product to market faster and feel confident walking away from it?

## 184 · Design principles
⏱ 20 s
- I used three checks. Could a first-time user see where to begin? Could a specialist go straight to the part they own? And could either of them tell what had been saved and what still stood between them and launch?

## 185 · Product-led growth
⏱ 20 s
- We used to rely on instructional content to explain product creation. I moved that first decision into the experience. A merchandiser chooses what they’re creating before they see the form, which matters when they’re trying the platform on their own.

## 186 · New form and navigation layout
⏱ 25 s
- I grouped the form around jobs like product information and pricing. A wizard would give a first-time user a sequence, but it would make a pricing specialist step through someone else’s work. With grouped navigation, both can get to where they need to go.

## 187 · Making the system trustworthy
⏱ 25 s
- Coming back to the original ticket, Draft tells me the product’s current status. Catalog readiness tells me what still needs attention. Live becomes available once the requirements are complete, and I can choose when to change the status.

## 188 · Prototype
[Open Prototype. Choose the first-time user flow and create a Product.]
- I’m setting up one product for my store. I’ll start with its name and SKU.
[Save and show the status and readiness feedback.]
- This is the moment that used to generate the support ticket. I can see that my work is saved, the product is still a draft, and there are steps left before I can make it live.
[If Live is available in this demo, complete the remaining requirements and show the change. Use Go back to slides to return.]

## 189 · Outcomes and impact
⏱ 30 s
- In the six months after launch, we saw 57% fewer support tickets. In testing, task completion reached 100%, the task took 33% less time and the usability score went from 64.3 to 88.5.

## 190 · The foundation for the platform
⏱ 15 s
- Sales reported that the redesign helped secure four new customers. We also contributed seven reusable components, which gave other teams form and status patterns they could use across the platform.

## 192 · Biggest learning
⏱ 20 s
- My biggest learning was to pay attention to what a label promises. A merchandiser was making a business decision based on one word, Live. Understanding that expectation changed the conversation with engineering and the problem we chose to solve.

## 191 · What I would have done next
⏱ 15 s
- I’d look more closely at the handoff between the person who prepares a product and the person who launches it. I’d watch them work through a real handoff and use that to decide where more flexibility would help.

## 193 · Thank you for listening!
- Thanks, Rebecca and Terence. I’m happy to walk back through the demo or talk more about how my PM and I got the redesign prioritized.
[Pause for questions.]
