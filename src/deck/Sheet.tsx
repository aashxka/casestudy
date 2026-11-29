import { Still } from "./Stage";
import { allSlides, HIDDEN } from "./slides";

/** /?sheet — every slide at once, for checking the deck against Figma. */
export function Sheet() {
  return (
    <div className="sheet">
      {allSlides.map((s, i) => (
        <figure key={s.name} className="sheet-cell">
          <div className="sheet-slide">
            <Still slide={s} />
          </div>
          <figcaption>
            {i + 1} · Figma {s.name}
            {HIDDEN.has(s.name) ? " · hidden" : ""}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
