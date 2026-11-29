# Case-study deck: design system

The visual source of truth is the VERDIGRIS Figma file: frames 1–6 (intro) and 7–11 (case study) in section `1860:5132`, plus the section nav in `1860:6450`. The content comes from the "doordash" Figma Slides deck, slide 7 to the end, with skipped slides left out. The reference style is the Commure brand-guidelines deck: flat colour fields, one idea per slide, small meta, nothing decorative.

The deck is delivered over a **Zoom / Meet screen share** from a browser tab. Every motion rule allows for a compressed 15–30 fps stream.

Values live in [`src/system/tokens.ts`](src/system/tokens.ts) and [`src/system/motion.ts`](src/system/motion.ts). Change a value there, not in a slide.

---

## 1. Stage and layout
- Every slide sits on a fixed **1280 × 832** stage (the Figma frame size). The stage is scaled to fit the window and letterboxed in the slide's own colour, so there are no black bars.
- **Intro:** 60 px margin. The display headline sits bottom-left (60 / 60), or top-left on the opener. The running label "Aashika" sits at (60, 60).
- **Case study:** 40 px inset on every side. The section nav is pinned bottom-left at (40, bottom 40). Content stays above y = 716 so it never touches the nav.
- Content blocks are centred horizontally as a group, or aligned to the 40 px inset. There are no other x positions.

## 2. Colour: one surface per slide
| surface | bg | ink | used for |
|---|---|---|---|
| bubblegum | `#FFB5EE` | `#4C0B3A` | the opener |
| aubergine | `#4C0B3A` | `#FFC4FC` | every other intro slide |
| cover | `#FFFFFF` | `#1B1B1B` | case-study cover (frame 7) |
| paper | `#FFFFFF` | `#0B4846` | case-study content slides |
| mint | `#C9F4E4` | `#0B4846` | section dividers and the thank-you slide |

- Text uses the slide's ink. Secondary text is that ink at 50 %. Quotes are graphite `#1B1B1B`, as in frame 11.
- **Cards:** a teal card (`#0B4846`, mint text) is a fact or finding. A mint card is a step in time (process, weeks). A teal step card marks the moment the plan changed (Pivot, Co-design).
- **Screens:** every product screenshot is a grey placeholder (`#EEF0EF`, radius 6–16) until the real shot is dropped in.
- **Semantic colour:** the only one is the red ✕ for a failed criterion (`#D93A3A`).

## 3. Type
| token | face | size / leading | where |
|---|---|---|---|
| display | Bricolage Grotesque ExtraBold, opsz 96 | 120 / 1.01 | intro statements |
| **title** | Bricolage SemiBold, opsz 14, −0.01em | **60** / 1.09 | **title slides:** case-study cover, section dividers, thank-you |
| **heading** | Bricolage SemiBold, opsz 14, −0.01em | **40** / 1.09 | **the page heading on every other slide** |
| quote | Bricolage Medium | 30 / 1.34 | quotes, "how might we", key questions |
| card | Bricolage Medium | 24 / 1.25 | card titles |
| subtitle | SF Pro Medium | 24 / 1.3 | the company under the cover title |
| label | Public Sans Medium | 18 / 1.2 | timeline titles, table headers, captions |
| body | SF Pro Regular | 16 / 1.75 | card and table copy |
| meta | SF Pro Medium | 16 / 1.2 | Role / Team rows, running label |
| nav | SF Pro Semibold, lowercase | 18 / 24 | section nav: active 100 %, others 16 % |

- Headlines are written as **authored lines** (`["I’m", "Aashika."]`) and never wrap on their own, because each line animates inside its own mask.
- Use at most three tokens per slide. The nav and the running label don't count.
- Use sentence case, except the nav, which is lowercase.

## 4. Motion
Every element declares a **layer**: 0 headline · 1 supporting text · 2 media, cards, rail · 3 footer, people, meta. Timing uses the element's *rank* among the layers on that slide, so gaps in the numbering never add dead time.

### 4.1 Two chapters, two axes
- **Intro: everything travels up.** Content leaves through the top and arrives from below. Headline lines roll inside a mask that clips only top and bottom.
- **Case study: everything drifts left.** Content leaves to the left and arrives from the right. Deeper layers travel further (+35 % per rank), and items inside a layer add 12 px each. That is the organic parallax.
- **Persistent chrome never travels.** The section nav and the running label stay in place. Only the lit nav item changes (opacity, 0.45 s).
- A transition between chapters uses the axis of the later slide. Going back is the exact mirror: pages travel down or right.

### 4.2 Cut: the next page PUSHES the current one
- **The whole slide moves as one unit.** Each slide is a full-window page: its background, the letterbox and its content.
  - On a cut, the incoming page pushes the outgoing one off: **up** on the intro, **left** in the case study.
  - Both pages share one curve (0.85 s, `cubic-bezier(0.65,0,0.25,1)`), so they stay joined. A 0 px gap is measured at every frame.
  - There is no wipe, no crossfade and no border between them. The window behind the pages takes the incoming colour, so even an interrupted push never shows a different colour.
- **Organic, not rigid.** Inside the incoming page, each layer trails its page a little (70 px × layer rank, +10 px per item) and settles after the page lands. The outgoing page's content rides it rigidly.
- **Chrome stays put.** The section nav and the running label sit above the pages and never move. Only the lit nav item changes.
- **Measured:**
  - Case study 8 → 9: the pages move 0 → −1440 / 1440 → 0 in about 0.85 s. Card 1 trails by 70 px and settles at about 1 s. The nav x stays 0 throughout.
  - Intro 1 → 2: the bubblegum page slides up and away. The aubergine page rises from below with "I'm Aashika." at its bottom, and the rail trails in last.

### 4.3 Smart animate: a kept scene
Consecutive slides with the same `scene` key keep one mounted scene. Nothing re-enters. What persists glides on a no-bounce spring (visual duration 0.8 s), and only what changed enters or leaves.
- **About (slides 2–4):** the headline swaps in place (old line rolls out, new rolls in, same cell). The **rail keeps moving up**: each slide scrolls the continuous dotted line so its own group of stops lands on the 60 px focus line, and the previous group scrolls out through the top.
- **Cover → detail:** the product panel drifts away left, the ink fades graphite → teal (0.6 s), and Role / Team arrive.
- **Criteria → workflow table:** the criteria card widens into the table. Each click reveals one result with its ✕, and the participants walk off to the left.
- **Design iterations ×3 and Usability ×2:** the heading holds and the content below swaps.

### 4.4 Builds (clicks inside a slide)
A build uses the chapter's enter motion with no layer delay. Stepping back un-builds it the mirror way. Builds are used only where the original deck had separate animation slides: Case Studies cards, Process plan → actual, the workflow table (5), and the pivot collage (2).

### 4.5 Tokens
| | intro (y) | case study (x) |
|---|---|---|
| enter | 0.72 s `cubic-bezier(0.16,1,0.3,1)` | 0.8 s `cubic-bezier(0.16,1,0.3,1)` |
| exit | 0.38 s `cubic-bezier(0.4,0,1,1)` | 0.5 s `cubic-bezier(0.45,0,0.55,1)` |
| travel | lines 118 % of the line · blocks 72 px | 140 px, +35 % per layer rank |
| handoff | 0.24 s | 0.26 s |

Stagger is 90 ms between layers on exit, 110 ms on enter, and 60 ms between items. These apply inside a kept scene and to builds. Smart animate uses a spring (0.8 s, bounce 0).

The push (between scenes) is 0.85 s `cubic-bezier(0.65,0,0.25,1)`, with a 70 px trail per layer. In the case study, an in-scene exit fades in 0.28 s while it drifts for 0.5 s, so two headings never overlap.

### 4.6 Screen-share and accessibility rules
- Nothing that carries meaning is shorter than about 300 ms, and there is no blur. Colour changes travel with their page; nothing crossfades full-screen, because a crossfade turns into compression blocks.
- Interrupts: a key press during a transition jumps to the newest slide. Nothing queues.
- **Reduced motion** (OS setting, or `?reduced`):
  - Pages crossfade in 0.3 s instead of pushing.
  - Elements fade with no travel. The incoming one waits 160 ms, so two headings never overlap.
  - The rail jumps behind a quick opacity dip instead of scrolling.
  - Morphs (criteria card, collage) jump instead of travelling.
- The cursor hides after 2 s still, so it never sits on a slide while you share.

## 5. Presenting
- **Navigation:** → / Space / PageDown / click go to the next slide. ← / PageUp / Shift-click go back. Home and End jump to the first and last slide. F toggles fullscreen.
- **Deep links:** `#12` opens slide 12 and `#20.3` opens slide 20 at build step 3. Use them for rehearsal.
- **Tuning:** `?tune` opens the DialKit motion panel. Use its Copy button to paste tuned values back into `DEFAULT_MOTION`.

## 6. Adding a slide
```tsx
{ id: "my-slide", chapter: "case", surface: "paper", section: "research",
  render: () => (<>
    <Heading lines={["One declarative sentence."]} />      {/* layer 0 */}
    <Row top={240}><Card title="…" item={0}>…</Card></Row> {/* layer 2 */}
  </>) }
```
- Add `scene: "x"` to two or more neighbouring slides to smart-animate between them.
- Use `steps: n` with `at={k}` on a `Rise` for builds.
- Use `show={…}` to keep an element mounted inside a kept scene.

## 7. Open items
- The screens are placeholders. Drop real exports into `public/media/` and swap each `<Screen>` for an `<img>`.
- The "Why design" rail stops are dots only, as in Figma.
- The pixel-art participants are stand-in figures, and their counts on the workflow table are illustrative, like the original animation.
- The icons on the Business Goals, Research and Principles cards are empty glyph slots.
- Section dividers use the 60 px title size because they are title slides. To set them to 40 px, change `Title` to `Heading` in `verdigris.tsx`.
