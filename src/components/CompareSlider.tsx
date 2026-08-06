import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "../lib/analytics";

const BEFORE = "./assets/generated/hero-before-aligned.webp";
const AFTER = "./assets/generated/hero-after-aligned.webp";

/**
 * Draggable, keyboard-accessible before/after comparison.
 * `pos` is the divider position in % from the left — everything left of
 * the divider shows the raw phone photo, everything right the OPIFICA master.
 */
export function CompareSlider({
  interactionEvent = "hero_transformation_interacted",
}: {
  /** Analytics event fired on first interaction — lets the same approved
   *  comparison be reused outside the hero without double-counting. */
  interactionEvent?: string;
} = {}) {
  const [pos, setPos] = useState(65);
  const [ready, setReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const played = useRef(false);
  const interacted = useRef(false);

  const markInteracted = useCallback(() => {
    if (interacted.current) return;
    interacted.current = true;
    track(interactionEvent);
  }, [interactionEvent]);

  // One-time intro: polished image first, divider settles 65% -> 45%.
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPos(45);
      setReady(true);
      return;
    }
    const t1 = window.setTimeout(() => setReady(true), 350);
    const t2 = window.setTimeout(() => setPos(45), 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const setFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(96, Math.max(4, pct)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    markInteracted();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging.current) setFromClientX(e.clientX);
  };

  const endDrag = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    markInteracted();
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setPos((p) => Math.max(4, p - 5));
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setPos((p) => Math.min(96, p + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPos(4);
    } else if (e.key === "End") {
      e.preventDefault();
      setPos(96);
    }
  };

  const showingBefore = pos > 50;

  return (
    <figure className="w-full">
      <div
        ref={containerRef}
        className="relative w-full select-none overflow-hidden rounded-xl border border-hair-dark"
        style={{ aspectRatio: "4 / 3" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {/* After — the OPIFICA studio master (revealed first on load) */}
        <img
          src={AFTER}
          width={1400}
          height={1050}
          alt="The same fancy yellow pear-cut diamond ring with a rose-cut diamond halo as a controlled OPIFICA studio master on warm ivory"
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        {/* Before — raw phone photo, clipped to the left of the divider */}
        <img
          src={BEFORE}
          width={1400}
          height={1050}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            clipPath: `inset(0 ${100 - pos}% 0 0)`,
            transition: dragging.current ? "none" : "clip-path 1.1s cubic-bezier(0.22,1,0.36,1)",
            opacity: ready ? 1 : 0,
          }}
          draggable={false}
        />

        {/* Divider + handle */}
        <div
          className="absolute inset-y-0 z-10"
          style={{
            left: `${pos}%`,
            transition: dragging.current ? "none" : "left 1.1s cubic-bezier(0.22,1,0.36,1)",
            opacity: ready ? 1 : 0,
          }}
        >
          <div className="absolute inset-y-0 -translate-x-1/2 w-px bg-[rgba(244,240,230,0.65)]" />
          <button
            type="button"
            role="slider"
            aria-label="Comparison divider — left of the line is the raw phone photo, right is the OPIFICA studio master"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            aria-valuetext={`Divider at ${Math.round(pos)} percent`}
            onKeyDown={onKeyDown}
            className="compare-handle absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(244,240,230,0.5)] bg-[rgba(9,9,9,0.72)] backdrop-blur-sm text-ivory"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M7 4.5 2 10l5 5.5M13 4.5 18 10l-5 5.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>

        {/* Labels */}
        <span
          className="eyebrow pointer-events-none absolute left-4 top-4 rounded-full border border-hair-dark bg-[rgba(9,9,9,0.55)] px-3 py-1.5 text-ivory/85 backdrop-blur-sm"
          style={{ opacity: ready ? 1 : 0, transition: "opacity 0.5s ease" }}
        >
          Everyday photo
        </span>
        <span className="eyebrow pointer-events-none absolute right-4 top-4 rounded-full border border-hair-dark bg-[rgba(9,9,9,0.55)] px-3 py-1.5 text-champagne-hi backdrop-blur-sm">
          Opifica Studio
        </span>
      </div>

      {/* Mobile tap toggle — dragging conflicts with scrolling on touch */}
      <div
        className="mt-4 grid grid-cols-2 overflow-hidden rounded-full border border-hair-dark p-1 md:hidden"
        role="group"
        aria-label="Toggle before and after"
      >
        <button
          type="button"
          aria-pressed={showingBefore}
          onClick={() => {
            markInteracted();
            setPos(96);
          }}
          className={`min-h-[44px] rounded-full text-[13px] font-medium tracking-[0.08em] uppercase transition-colors ${
            showingBefore ? "bg-ivory text-obsidian" : "text-ivory/65"
          }`}
        >
          Before
        </button>
        <button
          type="button"
          aria-pressed={!showingBefore}
          onClick={() => {
            markInteracted();
            setPos(4);
          }}
          className={`min-h-[44px] rounded-full text-[13px] font-medium tracking-[0.08em] uppercase transition-colors ${
            !showingBefore ? "bg-ivory text-obsidian" : "text-ivory/65"
          }`}
        >
          Opifica
        </button>
      </div>
      <figcaption className="sr-only">
        Before and after comparison: a raw phone photograph of a fancy yellow pear-cut diamond ring with a
        rose-cut diamond halo on dark leather, and the same ring finished as a controlled OPIFICA studio master
        on warm ivory.
      </figcaption>
    </figure>
  );
}
