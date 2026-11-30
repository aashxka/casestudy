import { useCallback, useEffect, useRef, useState } from "react";
import { buildTransition } from "./plan";
import { autoAdvances, autoDelay, nextIndex, prevIndex, slides } from "./slides";

/**
 * Where the deck is, shared by every open window (presenter + audience) over a
 * BroadcastChannel. Every move is absolute ("go to 12"), stamped with a time,
 * so a late or duplicate message can never send a window backwards.
 */

export type Role = "presenter" | "audience";
export type Nav = {
  index: number;
  /** slide we are animating from (null = just show the slide) */
  from: number | null;
  nonce: number;
  step: number;
};

type Msg =
  | { type: "goto"; index: number; t: number; instant?: boolean; step?: number }
  | { type: "proto"; url: string | null; t: number }
  | { type: "hello" }
  | { type: "presenter" }
  | { type: "audience" };

const last = slides.length - 1;
const clamp = (i: number) => Math.max(0, Math.min(last, i));
const fromHash = () => {
  const m = location.hash.match(/^#(\d+)/);
  return m ? clamp(Number(m[1]) - 1) : 0;
};

export function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => matchMedia(query).matches || new URLSearchParams(location.search).has("reduced"));
  useEffect(() => {
    const mq = matchMedia(query);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function useDeck(role: Role) {
  const [nav, setNav] = useState<Nav>(() => ({ index: fromHash(), from: null, nonce: 0, step: 0 }));
  const navRef = useRef(nav);
  const stamp = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const presenterSeen = useRef(0);
  const audienceSeen = useRef(0);
  const [audienceOpen, setAudienceOpen] = useState(false);
  // A prototype opened from a slide link (48). While it is open the slides hold still.
  const [proto, setProto] = useState<string | null>(null);
  const protoRef = useRef<string | null>(null);
  const protoStamp = useRef(0);
  const reduced = useReducedMotion();

  const applyProto = useCallback((url: string | null) => {
    protoRef.current = url;
    setProto(url);
  }, []);
  const openProto = useCallback(
    (url: string | null) => {
      protoStamp.current = Date.now();
      applyProto(url);
      channel.current?.postMessage({ type: "proto", url, t: protoStamp.current } satisfies Msg);
    },
    [applyProto],
  );

  const apply = useCallback((index: number, instant = false, step = 0) => {
    if (!Number.isInteger(index)) return;
    index = clamp(index);
    const cur = navRef.current;
    if (index === cur.index && step === cur.step) return;
    const next: Nav = { index, step, from: instant ? null : cur.index, nonce: cur.nonce + 1 };
    navRef.current = next;
    setNav(next);
  }, []);

  const goto = useCallback(
    (index: number, instant = false, step = 0) => {
      const i = clamp(index);
      if ((i === navRef.current.index && step === navRef.current.step) || protoRef.current) return;
      stamp.current = Date.now();
      apply(i, instant, step);
      channel.current?.postMessage({ type: "goto", index: i, t: stamp.current, instant, step } satisfies Msg);
    },
    [apply],
  );
  const next = useCallback(() => {
    const { index, step } = navRef.current;
    if (slides[index].name === "16" && step < 2) goto(index, false, step + 1);
    else goto(nextIndex(index));
  }, [goto]);
  const prev = useCallback(() => {
    const { index, step } = navRef.current;
    if (slides[index].name === "16" && step > 0) goto(index, false, step - 1);
    else goto(prevIndex(index), false, slides[index].name === "17" ? 2 : 0);
  }, [goto]);

  // Window sync.
  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const ch = new BroadcastChannel("aashika-deck");
    channel.current = ch;
    ch.onmessage = (e: MessageEvent<Msg>) => {
      const m = e.data;
      if (m.type === "goto" && m.t >= stamp.current) {
        stamp.current = m.t;
        apply(m.index, m.instant, m.step);
      } else if (m.type === "proto" && m.t >= protoStamp.current) {
        protoStamp.current = m.t;
        applyProto(m.url);
      } else if (m.type === "hello" && role === "presenter") {
        ch.postMessage({ type: "goto", index: navRef.current.index, step: navRef.current.step, t: stamp.current || Date.now(), instant: true } satisfies Msg);
        ch.postMessage({ type: "proto", url: protoRef.current, t: protoStamp.current || Date.now() } satisfies Msg);
      } else if (m.type === "presenter") {
        presenterSeen.current = Date.now();
      } else if (m.type === "audience") {
        audienceSeen.current = Date.now();
      }
    };
    ch.postMessage({ type: "hello" } satisfies Msg);
    // Each window says it is alive once a second.
    const send = () => {
      ch.postMessage({ type: role } satisfies Msg);
      if (role === "presenter") setAudienceOpen(Date.now() - audienceSeen.current < 2500);
    };
    send();
    const beat = window.setInterval(send, 1000);
    return () => {
      clearInterval(beat);
      ch.close();
      channel.current = null;
    };
  }, [role, apply, applyProto]);

  // #12 in the address bar = slide 12 (rehearsal deep links).
  useEffect(() => {
    const h = `#${nav.index + 1}`;
    if (location.hash !== h) history.replaceState(null, "", h);
  }, [nav.index]);
  useEffect(() => {
    const on = () => goto(fromHash());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, [goto]);

  // Slides that play by themselves (none at the moment). Only one window drives it: the presenter when it
  // is open, otherwise the audience window.
  useEffect(() => {
    const { index, from } = nav;
    const forward = from != null && index === from + 1;
    // only when we arrived by going forward — stepping back never re-triggers it
    if (!forward || !autoAdvances(index)) return;
    const leader = role === "presenter" || Date.now() - presenterSeen.current > 2500;
    if (!leader) return;
    const ms = buildTransition(from, index, reduced).duration + autoDelay(index);
    const t = window.setTimeout(() => goto(index + 1), ms);
    return () => clearTimeout(t);
  }, [nav, role, goto, reduced]);

  return { nav, goto, next, prev, reduced, proto, openProto, audienceOpen };
}

/** Arrow keys, space, page keys; F toggles fullscreen. Escape closes an open prototype. */
export function useKeys(next: () => void, prev: () => void, goto: (i: number) => void, protoOpen = false, closeProto?: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (protoOpen) {
        if (e.key === "Escape") closeProto?.();
        return;
      }
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === "Home" || e.key.toLowerCase() === "r") goto(0);
      else if (e.key === "End") goto(last);
      else if (e.key === "f" || e.key === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
      }
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, [next, prev, goto, protoOpen, closeProto]);
}

/** Slide links (e.g. "Prototype" on 48) ask to open in the deck instead of a new tab. */
export function useSlideLinks(open: (url: string) => void) {
  useEffect(() => {
    const on = (e: Event) => open((e as CustomEvent<string>).detail);
    addEventListener("deck:link", on);
    return () => removeEventListener("deck:link", on);
  }, [open]);
}
