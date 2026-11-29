import type { ReactNode } from "react";
import type { SurfaceId } from "../system/tokens";

export type SlideRenderProps = {
  /** Current build step inside this slide (0 = just arrived). */
  step: number;
};

export type Chapter = "intro" | "case";

export type SlideDef = {
  id: string;
  /** intro travels up (vertical); the case study drifts left (horizontal). */
  chapter: Chapter;
  surface: SurfaceId;
  /**
   * Consecutive slides with the same scene key SMART-ANIMATE: the scene stays
   * mounted and only what changed moves. A new key = a CUT.
   */
  scene?: string;
  /** Extra clicks inside the slide (builds). */
  steps?: number;
  /** Persistent case-study nav: which section is lit. */
  section?: SectionId;
  /** Persistent running label, top-left (intro). */
  label?: string;
  render: (props: SlideRenderProps) => ReactNode;
};

export type SectionId = "context" | "problem" | "research" | "pivot" | "solution" | "learnings";
