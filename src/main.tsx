import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Audience } from "./deck/Audience";
import { Presenter } from "./deck/Presenter";
import { Sheet } from "./deck/Sheet";
import "./system/theme.css";

/** /            → the deck (share this window)
 *  /?presenter  → presenter view: notes, next slide, timer, every slide
 *  /?sheet      → every slide on one page (checking against Figma) */
const q = new URLSearchParams(location.search);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="paper-to-alpha" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -10 -10 -10 1 29" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
    </svg>
    {q.has("presenter") ? <Presenter /> : q.has("sheet") ? <Sheet /> : <Audience />}
  </StrictMode>,
);
