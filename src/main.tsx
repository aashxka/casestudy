import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Deck } from "./deck/Deck";
import { introSlides } from "./slides/intro";
import { verdigrisSlides } from "./slides/verdigris";
import "./system/theme.css";

const slides = [...introSlides, ...verdigrisSlides];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Deck slides={slides} />
  </StrictMode>,
);
