# Case-study deck: design and motion rules

**Theme v2 (2026-11-29).** Her restyle in Figma file "Untitled" (`UhlPIoSnmFo6uv8v8ZWf5K`, section `18:25204`) is the visual source now: a new intro, a teal Verdigris theme, user goals / pains, and the whole Elastic Path ("Improved product creation workflow") case study.

- [`scripts/deck-v2.py`](scripts/deck-v2.py) builds the deck: `src/deck/frames.json` (intro + Verdigris) and `src/deck/elastic-path.json` (Elastic Path).
  - Inputs: `scripts/figma-dump/v1-frames.json` (the deck before this pass: section "new" + `deck-rules.py` + hand edits) and her new frames, dumped to `scripts/figma-dump/v2/`.
  - It is reproducible: run `python3 scripts/deck-v2.py` after any change to it.
  - `deck-rules.py` and `elastic-path.py` made the earlier versions; don't run them now (they would overwrite this pass).
- Slide numbers below are show numbers (`#7` in the address bar). Slide names (the "Figma …" in the presenter bar) are the old frame names for the intro and Verdigris, and her new frame numbers for user goals / pains (163, 164) and Elastic Path (165–193).

## Slide rules

### Canvas
- Every slide is **1280 × 832**, scaled to fit the window.
- Every slide keeps **40 px from every edge**:
  - Nothing starts before x 40 or y 40, and nothing ends after x 1240 or y 792.
  - Exceptions: the context cards queued off to the right (#9–10), the Elastic Path purse drawing that bleeds off the right edge (#49, her frame), and the title-page panels' rounded images.
- **The title is at the top, the nav is at the bottom, and the content is centred between them.**
  - The title sits at (40, 40) and the section nav at (40, 768).
  - With a title, the content is centred on y 434, midway between the title row (ending at 100) and the nav; under a two-line title, midway between 160 and the nav.
  - Without a title, it is centred on y 404.
  - Content keeps the 40 px left edge, except where it is centred: the criteria table (#19, #22), the annotated chatbot, the collage, the process rows, the Elastic Path diagrams and screens.
- **Builds: the first step is laid out, and each later step only adds.** Nothing already on screen moves.
  - #16 → 18: one more research method each time.
  - #25 → 26: the process row opens (see Motion).
- **Criteria and results (#19):** the participants sit on the top row (y 40) and the table is centred below them, in one 794 px column.

### Spacing
| Between | px |
|---|---|
| A card's edge and its content (padding), every card, chip and table | 24 |
| Cards in a grid, both columns and rows; process chips | 24 |
| A label and its text | 8 |
| A block of text and the cards or visual below it | 48 |
| A screen and its caption | 16 |
| A table header and its table | 24 |
| Table rows | 24 |
| List items | 16 |

### Colour
Each case study has its own theme. The intro keeps its pink and plum.

| | Verdigris | Elastic Path |
|---|---|---|
| Dividers, title pages, Thank you | `#073838`, titles `#A5F8F5` | `#4C0B3A`, titles `#FFB5EE` |
| Slides | `#E1EEF1`, ink `#073838` | `#F1E1EC`, ink `#4C0B3A` |
| Secondary text (labels, dates, attribution) | ink at 70 % | ink at 70 % |
| Cards, tables, screen trays | `#073838`, words `#A5F8F5`, dates and table rows `#E1EEF1` | `#4C0B3A`, words `#FFB5EE` |
| Light chips (pivot, co-design) | `#99D3E2`, ink | — |
| Section nav | lit item ink (accent on dark pages), the rest at 50 % | same |

- Secondary text is 70 % (it was 50 % on white): 50 % measured 2.8:1 on the tinted pages, 70 % is 4.8:1, the value her role labels use. The nav keeps its 50 % rule.
- Line drawings that sit on a dark card are shown light (inverted, `screen`); line drawings on white paper that sit on a page (the participants) use `multiply`, so the paper takes the page colour.

### Type
| Role | Font | Size / line | Weight | Tracking | Used on |
|---|---|---|---|---|---|
| Intro headline | Bricolage Grotesque 96pt | 120 / 101 % | ExtraBold | 0 | #1–4, plum on pink |
| Title page | Bricolage Grotesque | 72 / 109 % | Medium | −2 % | #6 / #7, #43 / #44 (her frames 139–140, 165–166) |
| Chapter title | Bricolage Grotesque | 72 / 109 % | SemiBold | −2 % | Dividers and Thank you. A two-word title breaks onto two lines. |
| Case-study card title | Bricolage Grotesque | 48 / 101 % | SemiBold | −1 % | #5 |
| Slide heading | Bricolage Grotesque | 48 / 60 | Medium | 0 | "Business goals", "Process", "User Goals" … (two lines where the heading is long) |
| Quote / statement | Bricolage Grotesque | 40 / 52 | Medium | −2 % | #13, #20, #25, #60, #67, #69 |
| Card label | Bricolage Grotesque | 20 / 31 | Regular | +1 % | Context cards, Elastic Path cards (her context-slide card) |
| Card words | SF Pro Text | 24 / 32 | Regular | 0 | The words at the bottom of a labelled card |
| Words in a card with no label | SF Pro Text | 20 / 28 | Regular | 0 | Icon cards (business goals, design principles, user goals / pains) — her round 2 |
| Step card | SF Pro Text | date 20 / 28 Regular at 50 % of the words' colour, words 20 / 28 Medium | | 0 | Process chips, co-design (her round 2) |
| Lead-in sentence | SF Pro Text | 24 / 30 | Regular | 0 | A sentence above cards or a screen, 16 px under the heading |
| Body, lists, screen captions | SF Pro Text | 20 / 28 | Regular | 0 | |
| Label / meta | SF Pro Text | 20 / 28 | Regular or Medium | 0 | Ink 70 %: method labels, trade-off labels |
| Attribution | SF Pro Text | 24 / 32 | Regular | 0 | #13 (her quote slide) |
| Role / Team | SF Pro Text | 20 / 28 | Medium | 0 | Label at 70 %, value 100 %, 8 apart; #7, #44 |
| Table header | Bricolage Grotesque | 24 / 31 | Medium | 0 | Every table |
| Table rows, annotations | SF Pro Text | 16 / 24 | Regular | 0 | Counts such as **8 of 9** are Semibold. |
| Section nav | SF Pro Text | 16 / 24 | Medium when lit, Regular at 50 % otherwise | 0 | Bottom of every chapter slide |

Bricolage's optical size follows the font size, as it does in Figma. Figma's SF Pro renders at the same width as the installed "SF Pro Text", to within 1 px.

### Components
- **Card:** the theme's dark fill, radius 8, padding 24, 24 between cards. A label (if any) at the top, the words at the bottom.
- **Icon card** (business goals, design principles, user goals / pains): 282 × 196, the icon top-left, the words bottom-left. Her light icons on business goals and user goals / pains; the design-principle icons are inverted to match.
- **Step card** (process, co-design): the date on top, the words below (two lines): 8 px below on process chips, 24 on co-design. Process chips hug their words.
  - #15: the five steps, centred.
  - #26 (her frame 149): the row opens to the edges and the pivot + co-design chips (light, `#99D3E2`) sit above the gap, 24 up. Seven chips on one line would be 1223 px, wider than the page.
- **Stat card** (results after the redesign): stat + words, padding 24 (theme.css), 24 between.
- **Table:** the dark card, padding 24; header in the accent; rows `#E1EEF1`; no row lines. On "Where AI belongs" the header sits above the table, in ink.
- **Screens** (concept / design iterations): on the page, no tray (her round 2); caption 16 px under each, SF Pro 24 / 30 in ink. Two side by side, 588 wide, 24 apart.
- **Collage** (#33–34): the live criteria table, scaled (`sc`) and turned, centred; the logos sit on it; on #34 the AI UX Playground card is centred on top.
- **Icons:** her aqua line icons (round 2): business goals and user goals / pains (clock, chess piece, people, handshake), design principles (checklist, people, disclosure, magnifier), research methods (papers, laptop). The cheering participant on #28 is her drawing.
- **Section nav:** each item is clickable and goes to the first slide of that section in the same case study (hover lifts an inactive item to 80 %).

## Motion

**Every slide change is a 300 ms crossfade**, except for the moments she set by hand.

| Moment | Motion |
|---|---|
| Every other slide change | 300 ms crossfade. Whatever is identical on both slides stays put. New content follows the title by 80 ms, so the eye lands on the title first. |
| #1, as the deck opens | "Hi, Rebecca and Terence!" rises from the baseline of its bottom line, behind a mask (200 ms in). |
| #1 → 2 | The greeting sinks from its top line to its baseline (240 ms, ease-in); then "I'm Aashika." rises from its baseline (300 ms); 180 ms after it lands the timeline rises from its own mask. |
| #2 → 3 | The timeline scrolls away up (700 ms); "I'm Aashika." sinks and "How and why design?" rises; the three drawings come in one after another, 180 ms apart (1 → 2 → 3). |
| #3 → 4 | The headline swaps the same way; the three drawings fade back to 20 %; the jiu-jitsu drawing and the two photos come in 180 ms apart. |
| #4 → 5 | The page pushes up, then the two case-study cards rise. |
| #5 → a case study | Clicking a card (or →, for Verdigris) grows that study out of the card as a sheet, from 0.9× over 700 ms on the iOS sheet curve. |
| A study's Thank you → #5, or ← on its first slide | The study shrinks back into its card (420 ms). |
| #6 → 7, #43 → 44 | Smart animate: the title and company stay; the image gives way to role / team. |
| Into a chapter divider | The crossfade, plus the chapter title rising from behind a mask, starting 80 ms in. |
| #9 → 10 (context cards) | Each click brings the next card forward (1.2×, the others at 50 %) over 520 ms. |
| #31 → 32 (collage) | The criteria table tilts, shrinks and moves to the middle (the morph spring); only once it has settled (800 ms) do the logos drift in, one after another. |
| #32 → 33 | The AI UX Playground card drifts in and lands in the middle, on top. Nothing else moves. |
| #19 → 28 (walk-off, plays by itself) | The standing participants walk off to the left one at a time (175 ms each, 90 ms apart). On #28 the four who stay throw their hands up (her drawing) and move 40 px left. |
| #34 → 35 (process) | The page crossfades in with the row closed, as on #15; then the first three steps move left and the last two right (500 ms), and pivot + co-design fade in above the gap. |
| #39 → 40 (user goals → user pains) | "User Pains" comes up to full ink and "User Goals" drops to 24 %; the cards swap (crossfade). |
| #57 → 58 | Smart animate: the storefront card glides to the middle as the platform side leaves and the purse comes in. |

### Tokens (`src/deck/motion.ts`)
| | value |
|---|---|
| page (crossfade) | 300 ms, `cubic-bezier(0.4, 0, 0.2, 1)` |
| lead | new content waits 80 ms after the title |
| reveal (a title rising from a mask) | 300 ms, `cubic-bezier(0, 0, 0.2, 1)` |
| intro.sink (a headline leaving below its baseline) | 240 ms, `cubic-bezier(0.4, 0, 1, 1)` |
| intro.beat | 180 ms: the timeline after "I'm Aashika.", and between drawings / photos |
| intro.scroll (timeline away) | 700 ms, `cubic-bezier(0.65, 0, 0.35, 1)` |
| context focus | 520 ms, `cubic-bezier(0.22, 1, 0.36, 1)` (theme.css) |
| push (#4 → 5) | 850 ms, `cubic-bezier(0.65, 0, 0.25, 1)` |
| morph (smart animate) | no-bounce spring that settles at 800 ms |
| expand (cards ↔ a study) | 0.9 → 1 over 700 ms, `cubic-bezier(0.32, 0.72, 0, 1)`; fade 260 ms; back: 420 ms |
| split (#25 → 26) | 500 ms, `cubic-bezier(0.23, 1, 0.32, 1)`, after the 300 ms crossfade; new chips 280 ms later |

The hand-set moments live in plan.ts: `introStep`, `entranceLayers`, `cardToSheet`, `processSplit`, and the smart-animate engine (`referenceTransition`).

- Everything runs on the Web Animations API and animates `opacity`, `transform` and `clip-path`.
- A key press during a transition starts the next one from where the slide will land. Nothing queues.
- **Reduced motion** (the OS setting, or `?reduced`) turns every transition into a 300 ms crossfade.
- The audience cursor hides after 2 s without moving, so it never sits on a shared slide.

## Order (her Figma section 18:25204)
- **Intro:** Hi → I'm Aashika + timeline → How and why design? → Outside of design → case-study cards.
- **Verdigris (#6–51):** title, role → Context → Problem space (the original chatbot, then the quote) → business goals → process → research methods → criteria and results → the chatbot didn't fit → annotated → pivot collage → how might we → process with the pivot → Design → principles → co-design → **user goals → user pains** → Prototype → where AI belongs → trade-offs → concept iterations → design iterations → usability test after redesign → results → Learnings → what I'd do next → what I learned → Thank you.
- **Dropped at her ask (2026-11-29):** the Research and Pivot dividers, "Will the chatbot work as an assistant…", Participants / Recruitment, Design system. Their talking points moved into the neighbouring notes. The walk-off run (83.1–84) came back in round 2.
- **Elastic Path (#52–79):** her frames 165–191 in her order, then Thank you. Nav: context · problem(s) · research · roadmap · users · design · outcomes · learnings, lit by the dividers (outcomes and learnings by their headings).
- Each study ends on Thank you; the next click goes back to the cards.

## Other behaviour
- **Figma 54–59 are hidden** in the show (`HIDDEN` in slides.ts). They still show, dimmed, in the presenter filmstrip.
- **The annotated chatbot's dotted leaders** reach their notes: short drawn dotted lines (`HLN`) carry each one from the screenshot's edge to its note.
- **Links open inside the deck.** "Prototype" on #32 (Verdigris) and #65 (Elastic Path, https://elasticpath.vercel.app) opens the live prototype full screen, with "Go back to slides" at the bottom-left.

## Presenter view (`/?presenter`)
- **Top bar:**
  - the timer (start, pause, reset)
  - the section
  - the slide number and Figma frame name
  - the clock
  - **Open audience view**
- **Main area:** the live slide (click to advance), the next slide, and your notes.
  - Notes are editable and saved per browser.
  - **Copy all notes** exports them to `src/notes.md`.
- **Filmstrip:** every slide, grouped by section.
- **Sync:** windows stay in sync over a BroadcastChannel. When the presenter view is open, it is the only window that drives the timed run.
