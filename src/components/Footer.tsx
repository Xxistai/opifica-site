import { useRef } from "react";
import { APP_URL, DEMO_URL, PRIMARY_CTA_LABEL } from "../lib/config";
import { track } from "../lib/analytics";
import { Wordmark } from "./Logo";

const GROUPS: { title: string; links: { label: string; href: string; dialog?: boolean }[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Meet OPIFIC", href: "#how-it-works" },
      { label: "Value", href: "#value" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Company",
    links: [{ label: "Contact", href: DEMO_URL }],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#privacy", dialog: true },
      { label: "Terms", href: "#terms", dialog: true },
    ],
  },
];

export function Footer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const openLegal = (label: string) => {
    if (titleRef.current) titleRef.current.textContent = label;
    dialogRef.current?.showModal();
  };

  return (
    <footer className="border-t border-hair-dark bg-obsidian py-16 md:py-20">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <a href="#top" aria-label="OPIFIC.ai — back to top" className="text-[#F3EEE4]">
              <Wordmark faceted className="h-[28px]" />
            </a>
            <p className="mt-5 max-w-[42ch] text-[15px] leading-[1.65] text-ivory/55">
              The jewellery-native creative operating system for design, product imagery, marketing
              and commerce.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-6">
            {GROUPS.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <p className="eyebrow text-ivory/40">{g.title}</p>
                <ul className="mt-5 space-y-3">
                  {g.links.map((l) => (
                    <li key={l.label}>
                      {l.dialog ? (
                        <button
                          type="button"
                          onClick={() => openLegal(l.label)}
                          className="text-[15px] text-ivory/70 transition-colors hover:text-ivory"
                        >
                          {l.label}
                        </button>
                      ) : (
                        <a
                          href={l.href}
                          className="text-[15px] text-ivory/70 transition-colors hover:text-ivory"
                        >
                          {l.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <p className="mt-10 text-[13px] leading-relaxed text-ivory/55">
          OPIFIC PTE LTD (UEN 202645899N). Registered office: 68 Circular Road,
          #02-01, Singapore 049422.
        </p>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-hair-dark pt-7">
          <p className="text-[13px] text-ivory/40">© 2026 OPIFIC.ai</p>
          <a
            href={APP_URL}
            className="text-[13px] text-ivory/55 transition-colors hover:text-ivory"
            onClick={() => track("signup_started", { location: "footer" })}
          >
            {PRIMARY_CTA_LABEL} →
          </a>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="w-[min(92vw,560px)] rounded-lg border rule-light bg-ivory p-8 text-graphite backdrop:bg-[rgba(9,9,9,0.6)]"
      >
        <h2 ref={titleRef} className="text-[22px] font-semibold tracking-tight">
          Privacy
        </h2>
        <p className="mt-4 text-[15.5px] leading-[1.65] text-graphite-muted">
          This document is being prepared and will be published before general availability. For
          any questions in the meantime, please reach out through the demonstration booking link.
        </p>
        <form method="dialog" className="mt-7">
          <button className="btn btn-primary-light !min-h-[44px] text-[14px]">Close</button>
        </form>
      </dialog>
    </footer>
  );
}

