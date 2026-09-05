import { APP_URL, PRIMARY_CTA_LABEL } from "../lib/config";
import { track } from "../lib/analytics";
import { CompareSlider } from "./CompareSlider";
import { Reveal } from "../lib/Reveal";

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-center bg-obsidian pb-16 pt-[104px] md:pb-20 md:pt-[120px]">
      {/* quiet warm radial, upper left — echoes the rim light in the master */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px 620px at 12% -8%, rgba(195,161,94,0.10), transparent 62%)",
        }}
      />
      <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-12 px-5 md:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow text-champagne">The creative operating system built for jewellers</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="text-hero mt-6 text-ivory">
              From concept
              <br />
              to <span className="serif-accent text-champagne-hi">reality.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-7 max-w-[46ch] text-[17px] leading-[1.65] text-ivory/72 md:text-[19px]">
              Research, design, photography, campaigns, quotations, costing and 3D — the whole
              life of a piece, in one studio built for jewellers.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={APP_URL}
                className="btn btn-primary"
                onClick={() => {
                  track("hero_primary_cta_clicked");
                  track("signup_started", { location: "hero" });
                }}
              >
                {PRIMARY_CTA_LABEL}
                <svg viewBox="0 0 16 16" className="arrow h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </a>
              <a href="#problem" className="btn btn-ghost-dark">
                See how the work changes
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.32}>
            <p className="eyebrow mt-9 text-ivory/45">
              Designed by jewellers. Built for real jewellery workflows.
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.15}>
            <CompareSlider />
            <p className="eyebrow mt-5 text-center text-champagne/80">
              One piece in. The whole launch moves forward.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
