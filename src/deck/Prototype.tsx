import { useEffect, useRef, useState } from "react";

/**
 * A slide link opened inside the deck: the live prototype fills the whole
 * window — nothing of the deck shows — with one way back, bottom-left.
 * Enters with a short fade + 0.98 → 1 scale; leaves faster than it came.
 */
export function Prototype({ url, onClose }: { url: string | null; onClose: () => void }) {
  const [shown, setShown] = useState(url);
  const [leaving, setLeaving] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (url) {
      setShown(url);
      setLeaving(false);
      return;
    }
    if (!shown) return;
    setLeaving(true);
    const t = setTimeout(() => {
      setShown(null);
      setLeaving(false);
    }, 180);
    return () => clearTimeout(t);
  }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keys go to the prototype straight away (arrows, space, typing).
  useEffect(() => {
    if (shown && !leaving) frame.current?.focus();
  }, [shown, leaving]);

  if (!shown) return null;
  return (
    <div className={`proto${leaving ? " is-leaving" : ""}`} role="dialog" aria-label="Live prototype">
      <iframe
        ref={frame}
        className="proto-frame"
        src={shown}
        title="Verdigris prototype"
        allow="clipboard-write; fullscreen"
        onLoad={() => frame.current?.focus()}
      />
      <button type="button" className="proto-back" onClick={onClose}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Go back to slides
      </button>
    </div>
  );
}
