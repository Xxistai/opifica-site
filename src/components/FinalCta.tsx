import { APP_URL, DEMO_URL, PRIMARY_CTA_LABEL } from "../lib/config";
import { track } from "../lib/analytics";
import { Mark } from "./Logo";
import { Reveal } from "../lib/Reveal";

/**
 * SECTION 8 — Final sign-up.
 * One last controlled transformation — raw source, finished image, campaign
 * output — then the two closing CTAs. Spacious, confident ending.
 */

const STRIP = [
  {
    src: "./assets/generated/hero-before-aligned.webp",
    tag: "iPhone photo",
    alt: "The everyday phone photograph of the yellow-diamond ring",
  },
  {
    src: "./assets/generated/hero-after-aligned.webp",
    tag: "Finished image",
    alt: "The same ring as a finished OPIFICA studio image",
  },
  {
    src: "./assets/generated/campaign-card-yellow.webp",
    tag: "Campaign output",
    alt: "The finished Yellow Diamond Ring campaign card created from the same piece",
  },
];

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-obsidian py-[90px] md:py-[140px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 540px at 50% 105%, rgba(195,161,94,0.13), transparent 65%)",
        }}
      />
      {/* Large low-contrast brand mark as a background object */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[8%] top-1/2 -translate-y-1/2"
      >
        <Mark className="h-[560px] w-[560px] text-ivory opacity-[0.05] md:h-[760px] md:w-[760px]" />
      </div>
      <div className="relative mx-auto max-w-[1440px] px-5 text-center md:px-10">
        <Reveal>
          <h2 className="text-section mx-auto max-w-[18ch] text-ivory">
            Bring your next piece to{" "}
            <span className="serif-accent text-champagne-hi">life.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-7 max-w-[52ch] text-[17px] leading-[1.7] text-ivory/70 md:text-[19px]">
            Start with an iPhone photo, a sketch or an idea. OPIFICA helps you turn it into
            professional creative work—all in one place.
          </p>
        </Reveal>

        {/* One final controlled transformation */}
        <div className="mx-auto mt-12 flex max-w-[860px] items-center justify-center gap-3 md:mt-16 md:gap-5">
          {STRIP.map((s, i) => (
            <Reveal key={s.tag} delay={0.12 + i * 0.12} className="flex min-w-0 items-center gap-3 md:gap-5">
              {i > 0 && (
                <svg
                  viewBox="0 0 24 16"
                  className="h-3 w-5 shrink-0 text-champagne/70 md:h-4 md:w-6"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M1 8h20M15 2.5 21.5 8 15 13.5" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              )}
              <figure className="min-w-0 border border-hair-dark bg-nearblack p-[5px]">
                <img
                  src={s.src}
                  alt={s.alt}
                  loading="lazy"
                  width={640}
                  height={640}
                  className="block aspect-square w-full max-w-[220px] object-cover"
                />
                <figcaption className="eyebrow px-1 py-2 !text-[9px] text-ivory/50 md:!text-[10px]">
                  {s.tag}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4 md:mt-14">
            <a
              href={APP_URL}
              className="btn btn-primary"
              onClick={() => track("signup_started", { location: "final_cta" })}
            >
              {PRIMARY_CTA_LABEL}
              <svg viewBox="0 0 16 16" className="arrow h-3.5 w-3.5" fill="none" aria-hidden="true">
                <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </a>
            <a
              href={DEMO_URL}
              className="btn btn-ghost-dark"
              onClick={() => track("demo_requested", { location: "final_cta" })}
            >
              Book a demonstration
            </a>
          </div>
        </Reveal>
        <Reveal delay={0.28}>
          <p className="eyebrow mt-12 text-ivory/45 md:mt-14">
            OPIFICA.ai — From concept to reality.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
