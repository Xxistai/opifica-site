import { Reveal } from "../lib/Reveal";
import { useViewEvent } from "../lib/analytics";

/**
 * SECTION 2 — The small-jeweller problem.
 * One beautiful piece at the centre; the conventional creative operation
 * builds up around it on scroll — five burdens only — then the clutter
 * resolves into three clear needs: photography, design, marketing.
 */

const CENTRE_IMG = "./assets/generated/hero-after-yellow.webp";

type Burden = {
  id: string;
  label: string;
  detail: string;
  icon: JSX.Element;
  /** Desktop placement + rotation — later burdens crowd the piece more. */
  className: string;
  delay: number;
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ICONS = {
  studio: (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true" {...stroke}>
      <rect x="8" y="3.5" width="12" height="9" transform="rotate(8 14 8)" />
      <path d="M13 13.5 12 26M12 26l-4.5 0M12 26l4.5 0M13.5 13.2l-2.5 3.8" />
    </svg>
  ),
  equipment: (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true" {...stroke}>
      <rect x="3" y="9" width="22" height="14" rx="2" />
      <circle cx="14" cy="16" r="4.5" />
      <path d="M10 9l2-3h4l2 3M21.5 12.5h.01" />
    </svg>
  ),
  specialists: (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true" {...stroke}>
      <circle cx="10" cy="9" r="3.5" />
      <path d="M4 23c0-4 2.6-6.5 6-6.5s6 2.5 6 6.5" />
      <circle cx="19.5" cy="10.5" r="3" />
      <path d="M18.5 16.6c3.2.3 5.5 2.6 5.5 6.4" />
    </svg>
  ),
  agency: (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true" {...stroke}>
      <path d="M6 3.5h12l4 4V24.5H6z" />
      <path d="M18 3.5v4h4M10 12h8M10 16h8M10 20h4.5" />
    </svg>
  ),
  handovers: (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true" {...stroke}>
      <path d="M3 8.5h6l1.8 2H16v9H3z" />
      <path d="M12 6.5h5.5l1.6 1.8H25v9h-5" />
      <path d="M17.5 21.5l3-2.4-3-2.4" />
    </svg>
  ),
};

const BURDENS: Burden[] = [
  {
    id: "studio",
    label: "Studio",
    detail: "Hired, borrowed or built",
    icon: ICONS.studio,
    className: "left-[2%] top-[4%] -rotate-2",
    delay: 0.1,
  },
  {
    id: "equipment",
    label: "Equipment",
    detail: "Camera · lenses · lighting",
    icon: ICONS.equipment,
    className: "right-[3%] top-[7%] rotate-[1.5deg]",
    delay: 0.22,
  },
  {
    id: "specialists",
    label: "Specialists",
    detail: "Photographer · designer · marketer",
    icon: ICONS.specialists,
    className: "left-[0%] top-[52%] rotate-[-1.5deg]",
    delay: 0.34,
  },
  {
    id: "agency",
    label: "Agency cost",
    detail: "Retainers, fees and day rates",
    icon: ICONS.agency,
    className: "right-[1%] top-[56%] rotate-[2.5deg]",
    delay: 0.46,
  },
  {
    id: "handovers",
    label: "Handovers",
    detail: "Briefs and files between tools",
    icon: ICONS.handovers,
    className: "left-[30%] bottom-[-2%] rotate-[-3deg]",
    delay: 0.58,
  },
];

const NEEDS = ["Photography", "Design", "Marketing"];

function BurdenNote({ burden }: { burden: Burden }) {
  return (
    <div className="flex items-start gap-3 text-graphite">
      <span className="mt-[2px] text-graphite/70">{burden.icon}</span>
      <span>
        <span className="eyebrow block !text-[11px] text-graphite">{burden.label}</span>
        <span className="mt-1 block text-[13px] leading-snug text-graphite-muted">
          {burden.detail}
        </span>
      </span>
    </div>
  );
}

export function SmallJeweller() {
  const viewRef = useViewEvent<HTMLElement>("problem_section_viewed");

  return (
    <section id="problem" ref={viewRef} className="bg-ivory py-[72px] text-graphite md:py-[110px]">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Two-column editorial header */}
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <p className="eyebrow accent-on-light">The small-team reality</p>
            <h2 className="text-section mt-5 max-w-[24ch]">
              Your jewellery has to look world-class.{" "}
              <span className="serif-accent accent-on-light">
                Your team does not have to be world-sized.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5">
            <p className="max-w-[46ch] text-[16.5px] leading-[1.7] text-graphite-muted md:mb-1">
              Customers judge a small jeweller against the same beautiful photography, design and
              content produced by global brands. Reaching that standard can mean specialist talent,
              studio equipment, agency fees and hours of coordination.
            </p>
          </Reveal>
        </div>

        {/* Desktop: the conventional operation builds up around one piece */}
        <div className="relative mx-auto mt-16 hidden max-w-[1060px] md:block">
          <div className="relative" style={{ aspectRatio: "16 / 9.5" }}>
            {/* Dashed connectors from each burden towards the piece */}
            <svg
              viewBox="0 0 100 60"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full text-graphite/30"
              aria-hidden="true"
            >
              {[
                "M16 10 L38 26",
                "M84 12 L62 26",
                "M14 36 L38 33",
                "M86 38 L62 33",
                "M42 55 L46 42",
              ].map((d) => (
                <path
                  key={d}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.35"
                  strokeDasharray="1.6 1.8"
                />
              ))}
            </svg>

            {/* Centre piece — wrap the Reveal in a plain positioning div so framer-motion's
                transforms don't overwrite the -translate-x/y-1/2 centering. */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 w-[30%] -translate-x-1/2 -translate-y-1/2">
              <Reveal>
                <figure className="border border-hair-light bg-paper p-[6px] shadow-[0_24px_60px_-30px_rgba(41,40,36,0.45)]">
                  <img
                    src={CENTRE_IMG}
                    alt="A yellow-diamond ring photographed to a world-class standard"
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="block w-full"
                  />
                  <figcaption className="eyebrow px-2 py-2 !text-[10px] text-graphite-muted">
                    The piece itself
                  </figcaption>
                </figure>
              </Reveal>
            </div>

            {/* Five burdens, revealed in sequence, crowding the piece */}
            {BURDENS.map((b) => (
              <Reveal key={b.id} delay={b.delay} className={`absolute w-[220px] ${b.className}`}>
                <BurdenNote burden={b} />
              </Reveal>
            ))}
          </div>
        </div>

        {/* Mobile: controlled vertical reveal */}
        <div className="mt-12 md:hidden">
          <Reveal>
            <figure className="border border-hair-light bg-paper p-[6px]">
              <img
                src={CENTRE_IMG}
                alt="A yellow-diamond ring photographed to a world-class standard"
                loading="lazy"
                width={1024}
                height={768}
                className="block w-full"
              />
              <figcaption className="eyebrow px-2 py-2 !text-[10px] text-graphite-muted">
                The piece itself
              </figcaption>
            </figure>
          </Reveal>
          <p className="eyebrow mt-8 text-graphite-muted">What it conventionally takes</p>
          <div className="mt-4 space-y-5 border-l border-hair-light pl-5">
            {BURDENS.map((b, i) => (
              <Reveal key={b.id} delay={0.06 * i}>
                <BurdenNote burden={b} />
              </Reveal>
            ))}
          </div>
        </div>

        {/* Closing statement + resolve into three needs */}
        <Reveal>
          <div className="mt-16 border-t border-hair-light pt-10 md:mt-20 md:flex md:items-end md:justify-between md:gap-12">
            <p className="serif-accent max-w-[34ch] text-[20px] leading-[1.5] text-graphite md:text-[23px]">
              The problem is not a lack of ideas. It is the time, people and cost needed to bring
              them to life professionally.
            </p>
            <div className="mt-10 md:mt-0 md:shrink-0">
              <p className="eyebrow !text-[10.5px] text-graphite-muted">
                Every piece needs the same three things
              </p>
              <ul className="mt-4 flex items-center gap-4 md:gap-5">
                {NEEDS.map((need, i) => (
                  <li key={need} className="flex items-center gap-4 md:gap-5">
                    {i > 0 && <span className="h-px w-6 bg-[rgba(41,40,36,0.3)]" aria-hidden="true" />}
                    <span className="eyebrow flex items-center gap-2 !text-[11.5px] text-graphite">
                      <span className="h-[5px] w-[5px] rounded-full bg-champagne" aria-hidden="true" />
                      {need}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
