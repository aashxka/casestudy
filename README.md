# Case-study deck

Aashika's Verdigris case-study deck, built in React from her Figma file (VERDIGRIS → page "presentaionn" → section "new", 65 slides).

```bash
npm install
npm run dev      # http://localhost:5190
npm run build    # static site in dist/ (Vercel builds this automatically)
```

## Presenting

1. Open **`/?presenter`**. You get the live slide, the next slide, your notes, a timer, and every slide below it, grouped by section.
2. Click **Open audience view** and drag that window to the screen you share. Press **F** in it for full screen.
3. Drive from either window; they stay in sync.

| Action | Keys and clicks |
|---|---|
| Next | click the slide · → · Space · PageDown · the › arrow (bottom-right) |
| Back | Shift-click · ← · PageUp · the ‹ arrow |
| First / last slide | Home / End |
| Full screen | F |
| Jump to a slide | click it in the presenter filmstrip, or open `#12` |

**Slide 48 · Prototype** — clicking the link opens the live prototype inside the deck, full screen. **Go back to slides** (bottom-left) or Esc returns. Clicked from the presenter view, it opens on the audience screen, and the presenter shows a "Back to slides" button.

**Hidden slides** — Figma 54–59 (the feature screenshots) are skipped in the show. They still appear, dimmed, in the presenter filmstrip. Edit `HIDDEN` in [`src/deck/slides.ts`](src/deck/slides.ts) to bring them back.

Slide 2 → 3 and slides 83 → 84 play by themselves. Slide 2 waits 180 ms after it lands; each step of 83 → 84 waits 90 ms. Going back never restarts that run. The delays are `autoDelay` in [`src/deck/slides.ts`](src/deck/slides.ts).

## Notes and timer

- The notes are adapted from the "doordash" Figma Slides deck and live in [`src/notes.md`](src/notes.md), one section per Figma frame. They are short spoken bullets: **bold** for key words, `[cues]` shown muted, `→` for the hand-off, `⏱` for a rough time.
- In the presenter view, read them at a glance. Click them (or **Edit**) to type; changes save in that browser. **Copy all notes** gives you the file back with your edits.
- Slides 82–83.8 share one note, so the text holds still while that run plays.
- The timer starts on your first slide change. Pause or reset it any time.

## Other views

- `/?sheet` shows every slide on one page.
- `/?reduced` previews the reduced-motion version, where every transition is a short crossfade.

## How it is built

- [`src/deck/frames.json`](src/deck/frames.json) holds every Figma layer: position, size, fills, text and styles. [`scripts/normalize.py`](scripts/normalize.py) generates it from the raw Figma dumps in `scripts/figma-dump/`.
- Images are in `public/deck/`. They are downscaled to about 2.5× their size on screen.
- [`src/deck/render.tsx`](src/deck/render.tsx) draws each layer exactly where Figma has it.
- [`src/deck/plan.ts`](src/deck/plan.ts) builds every transition.
- The motion values are in [`src/deck/motion.ts`](src/deck/motion.ts). The rules behind them are in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

When the Figma slides change, the layer dump has to be refreshed. Ask Claude to re-export section "new".
