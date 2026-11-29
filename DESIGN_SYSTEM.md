# Case-study deck: design and motion rules

The visual source of truth is the VERDIGRIS Figma file, page "presentaionn", section "new" (`1870:49704`). The deck draws her layers 1:1. It uses the same colours, type, positions and images, so nothing here restyles the slides. This file covers what Figma can't hold: motion, presenting, and the few places the code differs from the frames.

## Stage
- Every slide is drawn on the **1280 × 832** Figma frame, scaled to fit the window.
- The letterbox takes the slide's own colour, so there are never black bars. During a push, the letterbox travels with its page.
- Fonts are **Bricolage Grotesque** and **SF Pro**.
  - Bricolage's optical size follows the font size, as it does in Figma.
  - Figma's SF Pro renders at the same width as the installed "SF Pro Text", to within 1 px. SF Pro Medium gets −0.006 em tracking, so hugged rows such as Role / Team keep Figma's 4 px gaps.

## Where the code differs from the frames (on purpose)
- **The intro timeline (slides 3, 4, 12, 13) is one continuous rail**, as she asked.
  - The dotted line is at x = 977.85.
  - Every entry is exactly 176 px apart.
  - Each slide's group sits one screen (832 px) below the previous one, so the rail scrolls up one page per slide.
  - This moves slide 3's entries about 31 px left, onto the same line as 4, 12 and 13.
- **The section nav sits at (40, 756) on every slide.** In the frames, 47 has it at y 757 and 66 at y 747.
- **14's two project cards rise after the page lands.** The Figma frame shows them in place.
- **Figma 54–59 are hidden** in the show (`HIDDEN` in slides.ts), so 53 pushes straight to 60.
- **Links open inside the deck.** The "Prototype" link on 48 opens the live prototype full screen, with one "Go back to slides" button bottom-left. It enters at 0.98 → 1 with a fade (240 ms ease-out) and leaves in 180 ms.

## Motion

Every transition follows three rules:
1. **What is identical on both slides stays put.** This covers the nav, a heading that repeats, or a tray that holds a new screenshot.
2. **What moved, morphs.** Layers are matched the way Figma's Smart Animate matches them: by layer name and its position among same-named siblings, then by content when a layer was renamed.
3. **What is new arrives and what is gone leaves. Nothing just blinks away.**

| Moment | Motion |
|---|---|
| 1 → 2 | The whole page pushes **up**: the pink page leaves and the aubergine page brings "I'm Aashika." with it. It is one rigid motion with no stagger. |
| 2 → 3 | "I'm Aashika." stays put. The timeline slides up from the bottom. |
| 3 → 4 → 12 → 13 | The headline crossfades in place. The timeline scrolls up one page on a no-bounce spring. On 4, the "Aashika" label fades in. |
| 13 → 14 | The page pushes up with "Case studies". After a 200 ms beat, only the two project cards rise into place. |
| 14 → 7 | The case study grows out of the first card, starting at **0.9×** and never from nothing, and fades in fast. Going back reverses it. |
| 7 → end | Every cut **pushes left**: new content arrives from the right and the old leaves to the left. When the background colour changes, the whole page pushes, and only the nav stays. On a page arriving with the push, lower layers trail it by a few px and settle after it lands. |
| Smart animate (16→17, 22→23, 79→83, 41→43) | Matched layers glide on a no-bounce spring that settles at 0.8 s. New layers fade in where they live (scale 0.97 → 1). A replaced text crossfades and the outgoing copy leaves first, so two texts never overlap. |
| 83 → 84 (from the first deck, slide 20) | Participants **walk off to the left**: they move 36 px and fade over 0.5 s. All results stay visible from the start, as in Figma. |
| 41 → 43 (from the first deck, slide 23) | The table tilts away into the collage. The logos and the playground card drift in from the right, staggered 60 ms apart. |

### Tokens (`src/deck/motion.ts`)
| | value |
|---|---|
| push | 850 ms, `cubic-bezier(0.65, 0, 0.25, 1)` |
| trail | 40 px + 30 px per row lower down, settling 150 ms + 50 ms per row after the page |
| morph | no-bounce spring, settles at 800 ms (CSS `linear()` curve) |
| fade in / out | 420 ms expo-out after 90 ms / 200 ms ease-out |
| walk-off | 500 ms, `cubic-bezier(0.45, 0, 0.55, 1)`, 36 px |
| collage drift | 140 px + 12 px per item, 800 ms expo-out, 60 ms stagger |
| expand | 0.9 → 1 over 700 ms, `cubic-bezier(0.32, 0.72, 0, 1)`; fade 260 ms |
| auto-advance | 180 ms after each transition, 82 → 84 only |

- Everything runs on the Web Animations API, using `transform` and `opacity` wherever possible.
- A key press during a transition starts the next one from where the slide will land. Nothing queues.
- **Reduced motion** (the OS setting, or `?reduced`) turns every transition into a 300 ms crossfade.
- The audience cursor hides after 2 s still, so it never sits on a shared slide.

## Presenter view (`/?presenter`)
- Top bar: timer (start, pause, reset), section, slide number and Figma frame name, clock, and the **Open audience view** button.
- Main area: the live slide (click to advance), the next slide, and your notes. Notes are editable and saved per browser; **Copy all notes** exports them to `src/notes.md`.
- Filmstrip: every slide, grouped by the deck's sections (Intro, Case studies, Context, Problem space, Research, Pivot, Design, Learnings).
- Windows sync over a BroadcastChannel. When the presenter is open, it is the only window that drives the timed run.
