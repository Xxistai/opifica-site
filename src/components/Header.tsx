import { useEffect, useState } from "react";
import { APP_URL, PRIMARY_CTA_LABEL } from "../lib/config";
import { track } from "../lib/analytics";
import { Wordmark } from "./Logo";

const NAV = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Value", href: "#value" },
  { label: "Pricing", href: "#pricing" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open
          ? "bg-[rgba(9,9,9,0.82)] backdrop-blur-md border-b border-hair-dark"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div
        className={`relative mx-auto flex max-w-[1440px] items-center justify-between px-5 transition-all duration-500 md:px-10 ${
          scrolled ? "h-[64px]" : "h-[76px]"
        }`}
      >
        <a href="#top" aria-label="OPIFICA.ai — home" className="text-[#F3EEE4]">
          <Wordmark faceted className="h-[23px]" />
        </a>

        <nav
          aria-label="Primary"
          className="absolute left-1/2 hidden -translate-x-1/2 lg:block"
        >
          <ul className="flex items-center gap-10">
            {NAV.map((item, i) => (
              <li key={item.href}>
                <a href={item.href} className="nav-link">
                  <span className="nav-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-7 lg:flex">
          <a
            href={APP_URL}
            className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-ivory/55 transition-colors hover:text-ivory"
          >
            Sign in
          </a>
          <a
            href={APP_URL}
            className="btn-ghost-champagne"
            onClick={() => track("signup_started", { location: "header" })}
          >
            {PRIMARY_CTA_LABEL}
            <svg viewBox="0 0 14 14" className="h-3 w-3" fill="none" aria-hidden="true">
              <path d="M2 7h9M8 3.5 11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </a>
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <a
            href={APP_URL}
            className="btn-ghost-champagne !min-h-[40px] !px-4 text-[13px]"
            onClick={() => track("signup_started", { location: "header_mobile" })}
          >
            {PRIMARY_CTA_LABEL}
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-hair-dark text-ivory"
          >
            <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
              {open ? (
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.5" />
              ) : (
                <path d="M2.5 6h15M2.5 13h15" stroke="currentColor" strokeWidth="1.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="lg:hidden h-[calc(100svh-72px)] overflow-y-auto border-t border-hair-dark bg-obsidian px-5 pb-10 pt-6"
        >
          <nav aria-label="Mobile">
            <p className="eyebrow pb-2 text-ivory/35">Menu</p>
            <ul className="divide-y divide-[rgba(244,240,230,0.1)]">
              {NAV.map((item, i) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-5 text-[21px] font-medium text-ivory"
                  >
                    <span className="text-[11px] tracking-[0.08em] text-champagne/75" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={APP_URL}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-5 text-[21px] font-medium text-ivory/70"
                >
                  <span className="text-[11px] tracking-[0.08em] text-champagne/40" aria-hidden="true">
                    {String(NAV.length + 1).padStart(2, "0")}
                  </span>
                  Sign in
                </a>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
