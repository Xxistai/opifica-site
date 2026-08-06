import { Reveal } from "../lib/Reveal";
import { useViewEvent } from "../lib/analytics";

/**
 * Cost & time comparison — sits directly below the TryOpifica demo.
 * Purpose: after the visitor has seen OPIFICA transform their photograph,
 * show what the same finished image would cost in time and money three
 * other ways. All figures are indicative market ranges, sourced from
 * public 2025-2026 jewellery-photography rate cards.
 *
 * British English. No fabricated logos, testimonials or ROI claims.
 * Numbers are labelled as "indicative" and shown as ranges, not promises.
 */

type Row = {
  id: string;
  label: string;
  costPerImage: string;
  costTenPieces: string;
  timePerImage: string;
  timeTenPieces: string;
  effort: string;
  emphasis?: boolean;
};

const ROWS: Row[] = [
  {
    id: "freelance",
    label: "Freelance photographer",
    costPerImage: "US$25 – 150",
    costTenPieces: "US$250 – 1,500",
    timePerImage: "1 – 3 weeks",
    timeTenPieces: "1 – 3 weeks",
    effort: "Ship the piece. Wait for the shoot slot. Review, revise, wait again.",
  },
  {
    id: "studio",
    label: "Premium studio",
    costPerImage: "US$75 – 250",
    costTenPieces: "US$750 – 2,500",
    timePerImage: "2 – 6 weeks",
    timeTenPieces: "2 – 6 weeks",
    effort: "Insured hand-off, styling brief, retouching rounds and licensing.",
  },
  {
    id: "inhouse",
    label: "In-house shoot",
    costPerImage: "Your time",
    costTenPieces: "US$500 – 2,000 in equipment · plus 40 – 80 hours",
    timePerImage: "4 – 8 hours",
    timeTenPieces: "40 – 80 hours",
    effort: "Lighting, tethering, macro focus, background removal, retouching per image.",
  },
  {
    id: "opifica",
    label: "OPIFICA",
    costPerImage: "≈ 10 credits",
    costTenPieces: "≈ 100 credits",
    timePerImage: "Under a minute",
    timeTenPieces: "A few minutes",
    effort: "Upload one phone photograph. Choose the finish. Save the result.",
    emphasis: true,
  },
];

export function CostComparison() {
  const ref = useViewEvent<HTMLElement>("cost_comparison_viewed");

  return (
    <section
      ref={ref}
      aria-labelledby="cost-comparison-heading"
      className="bg-ivory pb-[72px] text-graphite md:pb-[110px]"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="border-t border-hair-light" aria-hidden />

        {/* Editorial header — same rhythm as Try OPIFICA above */}
        <div className="mt-[64px] grid gap-8 md:mt-[96px] md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Reveal>
              <p className="eyebrow accent-on-light">What the same photograph costs elsewhere</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2
                id="cost-comparison-heading"
                className="text-section mt-5 max-w-[24ch] text-graphite"
              >
                The same finished image.{" "}
                <span className="serif-accent text-champagne">A very different bill.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.16} className="md:col-span-5">
            <p className="max-w-[52ch] text-[16px] leading-[1.65] text-graphite-muted md:text-[17px]">
              Indicative 2026 market rates for a single catalogue-ready jewellery
              photograph. What you just saw with OPIFICA takes under a minute and
              costs roughly ten credits.
            </p>
          </Reveal>
        </div>

        {/* Comparison table — desktop */}
        <div className="mt-12 hidden md:mt-16 md:block">
          <div
            role="table"
            aria-label="Cost and time comparison for one catalogue-ready jewellery photograph"
            className="border border-hair-light bg-transparent"
          >
            {/* Column headings */}
            <div
              role="row"
              className="grid grid-cols-[1.4fr_1fr_1fr_1.4fr] gap-6 border-b border-hair-light bg-paper px-8 py-5"
            >
              <span role="columnheader" className="eyebrow text-graphite-muted">
                Approach
              </span>
              <span role="columnheader" className="eyebrow text-graphite-muted">
                Per finished image
              </span>
              <span role="columnheader" className="eyebrow text-graphite-muted">
                Time to delivery
              </span>
              <span role="columnheader" className="eyebrow text-graphite-muted">
                What the work involves
              </span>
            </div>

            {ROWS.map((row) => (
              <Reveal key={row.id} delay={0.04}>
                <div
                  role="row"
                  className={`grid grid-cols-[1.4fr_1fr_1fr_1.4fr] items-baseline gap-6 border-b border-hair-light px-8 py-7 last:border-b-0 ${
                    row.emphasis ? "bg-nearblack" : "bg-transparent"
                  }`}
                >
                  <div role="cell" className="flex flex-col gap-1.5">
                    <span
                      className={`text-[16px] font-medium tracking-[-0.005em] md:text-[17px] ${
                        row.emphasis ? "text-ivory" : "text-graphite"
                      }`}
                    >
                      {row.label}
                    </span>
                    {row.emphasis && (
                      <span className="eyebrow !text-[10px] text-champagne-hi">
                        This section, one moment ago
                      </span>
                    )}
                  </div>
                  <div role="cell" className="flex flex-col gap-1">
                    <span
                      className={`text-[17px] tracking-[-0.005em] md:text-[19px] ${
                        row.emphasis ? "text-ivory" : "text-graphite"
                      }`}
                    >
                      {row.costPerImage}
                    </span>
                    <span
                      className={`text-[12px] ${
                        row.emphasis ? "text-ivory/55" : "text-graphite-muted"
                      }`}
                    >
                      Ten pieces · {row.costTenPieces}
                    </span>
                  </div>
                  <div role="cell" className="flex flex-col gap-1">
                    <span
                      className={`text-[17px] tracking-[-0.005em] md:text-[19px] ${
                        row.emphasis ? "text-ivory" : "text-graphite"
                      }`}
                    >
                      {row.timePerImage}
                    </span>
                    <span
                      className={`text-[12px] ${
                        row.emphasis ? "text-ivory/55" : "text-graphite-muted"
                      }`}
                    >
                      Ten pieces · {row.timeTenPieces}
                    </span>
                  </div>
                  <div role="cell">
                    <p
                      className={`text-[14.5px] leading-[1.55] ${
                        row.emphasis ? "text-ivory/72" : "text-graphite-muted"
                      }`}
                    >
                      {row.effort}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Mobile — stacked cards */}
        <div className="mt-10 grid gap-4 md:hidden">
          {ROWS.map((row) => (
            <Reveal key={row.id} delay={0.04}>
              <article
                className={`border p-6 ${
                  row.emphasis
                    ? "border-champagne/40 bg-nearblack"
                    : "border-hair-light bg-transparent"
                }`}
              >
                <p
                  className={`text-[17px] font-medium tracking-[-0.005em] ${
                    row.emphasis ? "text-ivory" : "text-graphite"
                  }`}
                >
                  {row.label}
                </p>
                {row.emphasis && (
                  <p className="eyebrow mt-1 !text-[10px] text-champagne-hi">
                    This section, one moment ago
                  </p>
                )}

                <dl
                  className={`mt-5 grid grid-cols-2 gap-4 border-t pt-5 ${
                    row.emphasis ? "border-[rgba(244,240,230,0.16)]" : "border-hair-light"
                  }`}
                >
                  <div>
                    <dt
                      className={`eyebrow !text-[10px] ${
                        row.emphasis ? "text-ivory/55" : "text-graphite-muted"
                      }`}
                    >
                      Per image
                    </dt>
                    <dd
                      className={`mt-1 text-[16px] tracking-[-0.005em] ${
                        row.emphasis ? "text-ivory" : "text-graphite"
                      }`}
                    >
                      {row.costPerImage}
                    </dd>
                    <dd
                      className={`mt-1 text-[11.5px] ${
                        row.emphasis ? "text-ivory/55" : "text-graphite-muted"
                      }`}
                    >
                      Ten pieces · {row.costTenPieces}
                    </dd>
                  </div>
                  <div>
                    <dt
                      className={`eyebrow !text-[10px] ${
                        row.emphasis ? "text-ivory/55" : "text-graphite-muted"
                      }`}
                    >
                      Time
                    </dt>
                    <dd
                      className={`mt-1 text-[16px] tracking-[-0.005em] ${
                        row.emphasis ? "text-ivory" : "text-graphite"
                      }`}
                    >
                      {row.timePerImage}
                    </dd>
                    <dd
                      className={`mt-1 text-[11.5px] ${
                        row.emphasis ? "text-ivory/55" : "text-graphite-muted"
                      }`}
                    >
                      Ten pieces · {row.timeTenPieces}
                    </dd>
                  </div>
                </dl>

                <p
                  className={`mt-5 text-[14px] leading-[1.55] ${
                    row.emphasis ? "text-ivory/72" : "text-graphite-muted"
                  }`}
                >
                  {row.effort}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Footnote — sourcing */}
        <Reveal>
          <p className="eyebrow mt-10 !text-[10.5px] text-graphite-muted md:mt-14">
            Ranges reflect published 2025-2026 jewellery-photography rate cards from freelance,
            studio and in-house workflows worldwide. OPIFICA credit costs reflect one polished
            product photograph on the standard plan.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
