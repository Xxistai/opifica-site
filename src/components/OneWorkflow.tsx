import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Reveal } from "../lib/Reveal";
import { useViewEvent } from "../lib/analytics";

/**
 * SECTION 4 — The one OPIFICA workflow.
 * One horizontal path (vertical on mobile) that moves the same jewellery
 * piece through Research → Design → Photograph → Market, standing on the
 * shared foundation of Projects · Briefs · Library.
 */

const STAGES = [
  {
    id: "research",
    name: "Research",
    line: "Ideas, references and trends",
    src: "./assets/ui/ui-research-trends.webp",
    alt: "Jewellery trend intelligence — top movers, motifs, gemstones and settings over 90 days",
  },
  {
    id: "design",
    name: "Design",
    line: "Directions you can refine",
    src: "./assets/ui/ui-create-surprise.webp",
    alt: "OPIFICA Create — concept brief, references and controls for generating jewellery variants",
  },
  {
    id: "photograph",
    name: "Photograph",
    line: "The controlled product master",
    src: "./assets/generated/hero-after-yellow.webp",
    alt: "The same piece as a controlled OPIFICA studio master",
  },
  {
    id: "market",
    name: "Market",
    line: "Campaign and client material",
    src: "./assets/ui/ui-market-gallery.webp",
    alt: "Campaign gallery — product shots, model shots and short-form video ready to publish",
  },
];

export function OneWorkflow() {
  const viewRef = useViewEvent<HTMLElement>("workflow_section_viewed");
  const pathRef = useRef<HTMLDivElement>(null);
  const inView = useInView(pathRef, { once: true, margin: "-100px" });
  const reduced = useReducedMotion();
  const drawn = reduced || inView;

  return (
    <section id="how-it-works" ref={viewRef} className="bg-paper py-[72px] text-graphite md:py-[110px]">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <p className="eyebrow accent-on-light">Meet OPIFICA</p>
            <h2 className="text-section mt-5 max-w-[20ch]">
              Your one-stop creative workflow{" "}
              <span className="serif-accent accent-on-light">for jewellery.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5">
            <p className="max-w-[46ch] text-[16.5px] leading-[1.7] text-graphite-muted md:mb-1">
              Research ideas. Develop a design. Create the product image. Build the campaign. Keep
              the brief, assets and decisions together from beginning to end.
            </p>
          </Reveal>
        </div>

        {/* Desktop: horizontal path */}
        <div ref={pathRef} className="mt-16 hidden md:block">
          <div className="relative">
            {/* Champagne path behind the stages */}
            <div
              aria-hidden="true"
              className="absolute left-[4%] right-[4%] top-[92px] h-px origin-left bg-champagne"
              style={{
                transform: drawn ? "scaleX(1)" : "scaleX(0)",
                transition: reduced ? "none" : "transform 1.4s cubic-bezier(0.22,1,0.36,1) 0.2s",
              }}
            />
            <ol className="relative grid grid-cols-4 gap-8">
              {STAGES.map((stage, i) => (
                <li key={stage.id}>
                  <Reveal delay={0.12 * i}>
                    <figure className="border border-hair-light bg-ivory p-[5px]">
                      <img
                        src={stage.src}
                        alt={stage.alt}
                        loading="lazy"
                        width={1024}
                        height={768}
                        className="block w-full object-cover"
                        style={{ aspectRatio: "4 / 3" }}
                      />
                    </figure>
                    <div className="mt-5 flex items-baseline gap-3">
                      <span className="eyebrow !text-[10px] text-graphite-muted" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="eyebrow !text-[12px] text-graphite">
                          {stage.name}
                          {i < STAGES.length - 1 && (
                            <span aria-hidden="true" className="ml-3 accent-on-light">
                              →
                            </span>
                          )}
                        </p>
                        <p className="mt-1.5 text-[14px] leading-snug text-graphite-muted">
                          {stage.line}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Mobile: vertical path */}
        <div className="mt-12 md:hidden">
          <ol className="space-y-8 border-l border-champagne/60 pl-5">
            {STAGES.map((stage, i) => (
              <li key={stage.id}>
                <Reveal delay={0.05 * i}>
                  <p className="eyebrow !text-[11.5px] text-graphite">
                    <span className="mr-3 text-graphite-muted" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {stage.name}
                  </p>
                  <p className="mt-1.5 text-[14px] text-graphite-muted">{stage.line}</p>
                  <figure className="mt-3 border border-hair-light bg-ivory p-[4px]">
                    <img
                      src={stage.src}
                      alt={stage.alt}
                      loading="lazy"
                      width={1024}
                      height={768}
                      className="block w-full object-cover"
                      style={{ aspectRatio: "4 / 3" }}
                    />
                  </figure>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Shared foundation beneath every stage */}
        <Reveal>
          <div className="mt-12 border border-hair-light bg-ivory px-6 py-6 md:mt-14 md:flex md:items-center md:justify-between md:px-10">
            <p className="eyebrow !text-[12px] text-graphite">
              Projects <span className="accent-on-light">·</span> Briefs{" "}
              <span className="accent-on-light">·</span> Library
            </p>
            <p className="mt-3 text-[14.5px] leading-snug text-graphite-muted md:mt-0">
              The shared foundation beneath every stage — never a separate admin module.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <p className="serif-accent mt-14 max-w-[36ch] text-[20px] leading-[1.5] text-graphite md:text-[23px]">
            Create freely. Work professionally. Keep everything connected.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
