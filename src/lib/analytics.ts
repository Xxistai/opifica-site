/// <reference types="vite/client" />
import { useEffect, useRef } from "react";

/**
 * Lightweight analytics layer.
 *
 * Events are pushed to `window.dataLayer` so any tag manager or analytics
 * script added later can consume them without code changes. No personal or
 * sensitive content is collected — only event names and coarse labels.
 */

type EventProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: string, props?: EventProps) {
  if (typeof window === "undefined") return;
  (window.dataLayer ??= []).push({ event, ...props });
  if (import.meta.env.DEV) {
    console.debug("[analytics]", event, props ?? {});
  }
}

/**
 * Fires `event` once, the first time the referenced element becomes visible.
 */
export function useViewEvent<T extends HTMLElement = HTMLElement>(
  event: string,
  props?: EventProps,
) {
  const ref = useRef<T | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || fired.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !fired.current) {
          fired.current = true;
          track(event, props);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}
