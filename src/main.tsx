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
  <StrictMode>{q.has("presenter") ? <Presenter /> : q.has("sheet") ? <Sheet /> : <Audience />}</StrictMode>,
);
