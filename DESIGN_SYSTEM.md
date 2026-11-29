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
  - Content keeps the 40 px left edge, so slide #33's illustration stays left-aligned.
- **Builds: the first step is laid out, and each later step only adds.** Nothing already on screen moves.
  - #15 → 16: the question appears above the cards.
  - #17 → 18: pivot and co-design appear above the row.
  - #20 → 22: one more method each time.
- **Usability study (#23–33):** the participants sit on the top row (y 40), and the cards or the table are centred below them.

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
- **Cards, tables and screen trays use #D3EEF5 at 50 % with radius 4.** #24–32 keep their own tables exactly as they are.

### Type
| Role | Font | Size / line | Weight | Tracking | Used on |
|---|---|---|---|---|---|
| Title page | Bricolage Grotesque | 72 / 78.5 | Medium | −1 % | #7, #8. Kept exactly as they are. |
| Chapter title | Bricolage Grotesque | 72 / 109 % | SemiBold | −2 % | The dividers. A two-word title breaks onto two lines. |
| Slide heading | Bricolage Grotesque | 48 / 60 | Medium | 0 | "Business goals", "Process", "Co-design" … |
| Quote / statement | Bricolage Grotesque | 40 / 52 | Medium | −2 % | #13, #34, #40 |
| Card title | Bricolage Grotesque | 32 / 32 | Medium | 0 | Context cards |
| Card body | SF Pro Text | 20 / 28 | Regular | 0 | Text under a card title, lists |
| Words in a card with no title | SF Pro Text | 24 / 30 | Regular | 0 | Icon cards (business goals, design principles), step cards (process, co-design), screen captions (#46–47) |
| Lead-in sentence | SF Pro Text | 24 / 30 | Regular | 0 | A sentence above cards or a screen, at most 794 wide: #16, #50, #54 |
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
- **Stat card** (#54):
  - The stat (24 Medium) is followed by its words (20).
  - Padding 20, with 24 between cards.
- **Table** (#37, #45, #51):
  - The header (Bricolage 24) sits 24 px above the table.
  - Rows are 16 / 24 with 24 between them, and the table has padding 20.
  - There are no row lines.
- **Screen card** (#46–47):
  - Each screen sits in a card (fill, radius 4, padding 20) with its caption 16 px below it, inside the card.
  - Two cards sit side by side, 588 wide with 24 between.
- **Participants card** (#23):
  - It uses the card title and card body styles.
  - Two cards sit side by side (385 + 24 + 385), the same width as the table below them on #24.

## Motion

**Every slide change is a crossfade.** There are two exceptions, at her ask:
- the context cards on #10–11
- the participants walking off on #24–33

| Moment | Motion |
|---|---|
| Every slide change | 300 ms crossfade. Whatever is identical on both slides stays put. New content follows the title by 80 ms, so the eye lands on the title first. |
| Into a chapter divider (#9, #12, #19, #36, #41, #44, #55, #58) | The crossfade, plus the chapter title rising from behind a mask, starting 80 ms in. |
| #10 → 11 (context cards) | Each click brings the next card forward (1.2×, the others at 50 %) over 520 ms. |
| #24 → 33 (usability study) | The standing participants walk off to the left one at a time. The slides advance on their own 180 ms apart. On #33 the four who stay cheer in place. |

### Tokens (`src/deck/motion.ts`)
| | value |
|---|---|
| page (crossfade) | 300 ms, `cubic-bezier(0.4, 0, 0.2, 1)` |
| lead | new content waits 80 ms after the title |
| reveal (chapter title from a mask) | 300 ms, `cubic-bezier(0, 0, 0.2, 1)` |
| context focus | 520 ms, `cubic-bezier(0.22, 1, 0.36, 1)` (theme.css) |
| walk-off | 500 ms, `cubic-bezier(0.45, 0, 0.55, 1)`, 36 px |
| auto-advance | 180 ms after each transition, #24 → 33 only |

The push, morph, expand and collage tokens are still in `motion.ts` with the smart-animate engine (`referenceTransition` in plan.ts). Only the walk-off uses that engine now.

- Everything runs on the Web Animations API and animates `opacity`, plus `transform` and `clip-path` for the reveal and the walk-off.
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
