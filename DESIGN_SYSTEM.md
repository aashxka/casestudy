# Case-study deck: design and motion rules

The visual source is the VERDIGRIS Figma file, page "presentaionn", section "new" (`1870:49704`). The deck draws those layers from `src/deck/frames.json`. On top of them, every slide follows the **slide rules** below.

- [`scripts/deck-rules.py`](scripts/deck-rules.py) applies the rules to `frames.json`.
- Running it a second time changes nothing.
- Run it again after any re-export from Figma.

Slide numbers below are the show numbers (`#7` in the address bar). The Figma frame names are in brackets where the code needs them.

## Slide rules

### Canvas
- Every slide is **1280 × 832**, scaled to fit the window.
- Every slide keeps **40 px from every edge**:
  - Nothing starts before x 40 or y 40, and nothing ends after x 1240 or y 792.
  - The one exception: context cards that are queued off to the right on #10–11.
- **The title is at the top, the nav is at the bottom, and the content is centred between them.**
  - The title sits at (40, 40) and the section nav at (40, 768).
  - With a title, the content is centred on y 434, midway between the title row (ending at 100) and the nav.
  - Without a title, it is centred on y 404.
  - Content keeps the 40 px left edge, except where she asked for it centred: #23–33, #35 and #37–39 are centred on the slide.
- **Builds: the first step is laid out, and each later step only adds.** Nothing already on screen moves.
  - #15 → 16: the question appears above the cards.
  - #17 → 18: the row splits (the first three steps move left, the last two right) and pivot + co-design fit into the gap. The row sits in seven equal slots, so on #17 its five steps are centred.
  - #20 → 22: one more method each time.
- **Usability study (#23–33):** the participants sit on the top row (y 40), and the cards or the table are centred below them. The people, the cards and the table share one 794 px column, centred.

### Spacing
| Between | px |
|---|---|
| A card's edge and its content (padding) | 20 |
| Cards in a grid, both columns and rows | 24 |
| Step chips in one timeline row (process) | 8 |
| A label and its text | 8 |
| A block of text and the cards or visual below it | 48 |
| A screen and its caption | 16 |
| A table header and its table | 24 |
| Table rows | 24 |
| List items | 16 |

### Colour
- **Ink #1B1B1B** is used for headings, card titles, card text and table text.
- **Ink at 50 %** is for secondary text only: dates, method labels, attribution and the inactive nav items.
- **Chapter dividers have the background #E1EEF1.** These are:
  - Context
  - Problem space
  - Research
  - The pivot
  - Design
  - Prototype
  - Learnings and next steps
  - Thank you
- **Cards, tables and screen trays use #D3EEF5 at 50 % with radius 4.**

### Type
| Role | Font | Size / line | Weight | Tracking | Used on |
|---|---|---|---|---|---|
| Title page | Bricolage Grotesque | 72 / 78.5 | Medium | −1 % | #7, #8. Kept exactly as they are. |
| Chapter title | Bricolage Grotesque | 72 / 109 % | SemiBold | −2 % | The dividers. A two-word title breaks onto two lines. |
| Slide heading | Bricolage Grotesque | 48 / 60 | Medium | 0 | "Business goals", "Process", "Co-design" … |
| Quote / statement | Bricolage Grotesque | 40 / 52 | Medium | −2 % | #13, #34, #40 |
| Card title | Bricolage Grotesque | 32 / 32 | Medium | 0 | Context cards |
| Card body | SF Pro Text | 20 / 28 | Regular | 0 | Text under a card title, lists |
| Words in a card with no title | SF Pro Text | 24 / 30 | Regular | 0 | Icon cards (business goals, design principles), step cards (process, co-design) |
| Lead-in sentence | SF Pro Text | 24 / 30 | Regular | 0 | A sentence above cards or a screen: #16, #46 (16 px under the title), #51 (two lines, broken after "showed") |
| Screen caption | SF Pro Text | 20 / 28 | Regular | 0 | #47–48 (concept and design iterations) |
| Label / meta | SF Pro Text | 20 / 28 | Regular or Medium | 0 | Ink 50 %: dates, method labels, attribution |
| Role / Team | SF Pro Text | 24 / 32 | Regular | 0 | #8 |
| Table header | Bricolage Grotesque | 24 / 31 | Medium | 0 | Every table, as on "Criteria for success / Usability test results" |
| Table rows, annotations | SF Pro Text | 16 / 24 | Regular | 0 | Tables and the notes on #35. In the results column, counts such as **8 of 9** are Semibold. |
| Section nav | SF Pro Text | 16 / 24 | Medium when lit, Regular at 50 % otherwise | 0 | Bottom of every chapter slide |

Bricolage's optical size follows the font size, as it does in Figma. Figma's SF Pro renders at the same width as the installed "SF Pro Text", to within 1 px.

### Components
- **Card**:
  - Uses the card fill, radius 4 and padding 20.
  - The title sits at the top and the text at the bottom.
- **Icon card** (#15–16, #42):
  - 282 × 180, four across with 24 between, filling the 1200 width.
  - The icon is top-left. The words are bottom-left, 24 / 30.
- **Step card** (#17–18, #43):
  - The date (meta) is on top and the words 8 px below, 24 / 30.
  - Process chips hug their words. Co-design cards sit in a three-column grid (384 wide).
- **Stat card** (#51):
  - The stat (24 Medium) is followed by its words (20).
  - Padding 20, with 24 between cards.
- **Table** (#24–32, #37, #45):
  - The header (Bricolage 24) sits 24 px above the table.
  - Rows are 16 / 24 with 24 between them, and the table has padding 20.
  - There are no row lines.
- **Screen card** (#47–48):
  - Each screen sits in a card (fill, radius 4, padding 20) with its caption 16 px below it, inside the card.
  - Two cards sit side by side, 588 wide with 24 between.
- **Usability study cards** (#23):
  - The laptop card (188 × 180, the drawing filling it 12 px in) is followed by Participants and Recruitment (279 each, card title and body styles).
  - Together they span 794, the width of the table on #24.

## Motion

**Every slide change is a 300 ms crossfade**, except for the moments she set by hand.

| Moment | Motion |
|---|---|
| Every other slide change | 300 ms crossfade. Whatever is identical on both slides stays put. New content follows the title by 80 ms, so the eye lands on the title first. |
| #1 → 2 | The pink page slides up and out, and the aubergine page slides up in with "I'm Aashika." |
| #2 → 3 | Automatic, 180 ms after #2 lands. "I'm Aashika." holds and the timeline slides up from the bottom. |
| #3 → 4 → 5 | The timeline scrolls up (smart animate). The new headline rises from its own baseline, behind a mask, instead of coming from the edge of the screen. |
| #6 → 7 | Clicking the Verdigris card zooms the case study out of it as a sheet, from 0.9× (never 0×), over 700 ms on the iOS sheet curve. The radius goes from 24 to 0 as it fills the screen. The Elastic Path card doesn't respond to clicks, because it has no slides in this deck. |
| #7 → 8 | Smart animate. "Chatbot to investigative AI" and "Verdigris Technologies" don't move; only the image gives way to Role / Team. |
| Into a chapter divider (#9, #12, #19, #36, #41, #44, #52, #55) | The crossfade, plus the chapter title rising from behind a mask, starting 80 ms in. |
| #10 → 11 (context cards) | Each click brings the next card forward (1.2×, the others at 50 %) over 520 ms. |
| #22 → 23 | The usability-testing tile leaves its column, flies to the first slot of the card row and reshapes into the laptop card (500 ms ease-out). Participants and Recruitment fade in once it has passed, 300 ms in. |
| #17 → 18 (process) | The row opens over 500 ms: the first three steps move left and the last two move right. Pivot and co-design fade into the gap 280 ms in. |
| #24 → 33 (usability study) | The standing participants walk off to the left one at a time (175 ms each). The slides advance on their own 90 ms apart, about 3 s for the whole run. On #33 the four who stay cheer in place. |
| #38 → 39 (collage) | The table and logos glide left to make room, and the AI UX Playground card drifts in from the right. |

### Tokens (`src/deck/motion.ts`)
| | value |
|---|---|
| page (crossfade) | 300 ms, `cubic-bezier(0.4, 0, 0.2, 1)` |
| lead | new content waits 80 ms after the title |
| reveal (chapter title from a mask) | 300 ms, `cubic-bezier(0, 0, 0.2, 1)` |
| context focus | 520 ms, `cubic-bezier(0.22, 1, 0.36, 1)` (theme.css) |
| walk-off | 175 ms, `cubic-bezier(0.45, 0, 0.55, 1)`, 36 px |
| push (#1 → 2, #2 → 3) | 850 ms, `cubic-bezier(0.65, 0, 0.25, 1)` |
| morph (timeline scroll, #7 → 8) | no-bounce spring that settles at 800 ms |
| expand (#6 → 7) | 0.9 → 1 over 700 ms, `cubic-bezier(0.32, 0.72, 0, 1)`; fade 260 ms |
| split (#17 → 18) | 500 ms, `cubic-bezier(0.23, 1, 0.32, 1)`; new steps after 280 ms |
| fly (#22 → 23) | 500 ms, `cubic-bezier(0.23, 1, 0.32, 1)`; neighbours after 300 ms |
| auto-advance | 180 ms after #2 lands (→ 3); 90 ms between the #24 → 33 steps |

The hand-set moments run on the smart-animate engine (`referenceTransition` in plan.ts) or on small helpers next to it (`timelineRise`, `timelineStep`, `processSplit`, `tileToCard`).

- Everything runs on the Web Animations API and animates `opacity`, `transform` and `clip-path`.
- A key press during a transition starts the next one from where the slide will land. Nothing queues.
- **Reduced motion** (the OS setting, or `?reduced`) turns every transition into a 300 ms crossfade.
- The audience cursor hides after 2 s without moving, so it never sits on a shared slide.

## Second case study: Elastic Path (#58–80)

"Making product status impossible to miss" sits between Verdigris "What I learned" and "Thank you". It follows every slide rule above, with nothing new in the type, spacing, colour or motion.
- **Its own file.** [`scripts/elastic-path.py`](scripts/elastic-path.py) writes `src/deck/elastic-path.json`, which [`src/deck/cases.ts`](src/deck/cases.ts) merges in front of Figma 68. frames.json and the Verdigris slides are not touched.
- **Its own nav:** context · research · design · outcomes · reflection. It uses the same component and the same slot rule (20 px label + 18, 30 apart).
- **Image placeholders.** Each image slot is a dashed tile (layer type `PH`) that says which image goes there. To drop one in, give that layer `t: "REC"` and `f: [{ "src": "/deck/img/<file>", "mode": "FILL" }]` in the script, keep its box, and run the script again.
- **Still to write:** #79, "What I would improve next time", is a text placeholder.

## Other behaviour
- **The intro timeline (#3–5) is one continuous rail**, so it can keep scrolling up between slides.
- **Figma 54–59 are hidden** in the show (`HIDDEN` in slides.ts). They still show, dimmed, in the presenter filmstrip.
- **Removed at her ask:** Figma 49 (Why these features?), 52 (Design iterations C) and 53 (Iterations – final design). `REMOVED` in deck-rules.py drops them. The design section after Prototype runs: Where AI belongs, Design system, Concept iterations, Design iterations, Trade-offs, then the two usability-test slides.
- **#35's dotted leaders** reach their notes:
  - The leaders in the screenshot stop at its edge, so short drawn dotted lines (`HLN` layers, 1.4 px dots on a 4.2 px pitch, measured from the picture) carry each one to its note. The picture is unchanged.
  - Each note's first line sits on its leader.
- **Links open inside the deck.** The "Prototype" link on #44 opens the live prototype full screen, with "Go back to slides" at the bottom-left.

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
