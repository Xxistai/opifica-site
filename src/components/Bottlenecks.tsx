import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Reveal } from "../lib/Reveal";
import { useViewEvent } from "../lib/analytics";
import { CompareSlider } from "./CompareSlider";

/**
 * SECTION 3 — Three creative bottlenecks.
 * One continuous visual story with three chapters — Photography, Design,
 * Digital Marketing — followed by the transition reveal that pulls all
 * three paths into one OPIFICA project.
 */

const EQUIPMENT = ["Lighting rig", "Macro lens", "Light tent", "Tether station", "Retouch suite"];

const DECISIONS = ["Reference", "Stone", "Material", "Setting", "Refinement"];

function ChapterShell({
  chapter,
  children,
}: {
  chapter: { id: string; label: string; heading: string; problem: string; answer: string; bigLine: string };
  children: React.ReactNode;
}) {
  const viewRef = useViewEvent<HTMLDivElement>("bottleneck_chapter_viewed", {
    chapter: chapter.id,
  });

  return (
    <div ref={viewRef} className="border-l border-hair-dark pl-6 md:pl-12">
      <Reveal>
        <p className="eyebrow text-champagne">{chapter.label}</p>
        <h3 className="text-chapter mt-5 max-w-[26ch] text-ivory">{chapter.heading}</h3>
      </Reveal>
      <div className="mt-7 grid gap-8 md:grid-cols-2 md:gap-14">
        <Reveal delay={0.08}>
          <p className="eyebrow !text-[10.5px] text-ivory/40">The problem</p>
          <p className="mt-3 max-w-[46ch] text-[16px] leading-[1.65] text-ivory/68">
            {chapter.problem}
          </p>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="eyebrow !text-[10.5px] text-champagne/80">The OPIFICA answer</p>
          <p className="mt-3 max-w-[46ch] text-[16px] leading-[1.65] text-ivory/80">
            {chapter.answer}
          </p>
        </Reveal>
      </div>
      <Reveal delay={0.2}>
        <p className="mt-10 text-[clamp(22px,3.2vw,40px)] font-medium uppercase leading-[1.1] tracking-[0.04em] text-ivory/90">
          {chapter.bigLine}
        </p>
      </Reveal>
      <div className="mt-8">{children}</div>
    </div>
  );
}

/** Conventional studio set-up that appears, then collapses away. */
function EquipmentCollapse() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduced = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setCollapsed(true);
      return;
    }
    const t = window.setTimeout(() => setCollapsed(true), 1700);
    return () => window.clearTimeout(t);
  }, [inView, reduced]);

  return (
    <div ref={ref} aria-label="The conventional studio set-up, collapsed away by OPIFICA">
      <p className="eyebrow !text-[10.5px] text-ivory/40">What this shot normally requires</p>
      <div className="relative mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        {EQUIPMENT.map((item, i) => (
          <span
            key={item}
            className="relative whitespace-nowrap rounded-full border border-hair-dark px-3.5 py-1.5 text-[12.5px] text-ivory/70"
            style={{
              opacity: !inView && !reduced ? 0 : collapsed ? 0.32 : 1,
              transform: collapsed ? "scale(0.96)" : "scale(1)",
              transition: reduced
                ? "none"
                : `opacity 0.5s ease ${collapsed ? i * 0.05 : 0.15 + i * 0.12}s, transform 0.5s ease ${
                    collapsed ? i * 0.05 : 0.15 + i * 0.12
                  }s`,
            }}
          >
            {item}
            <span
              aria-hidden="true"
              className="absolute left-2 right-2 top-1/2 h-px origin-left bg-champagne"
              style={{
                transform: collapsed ? "scaleX(1)" : "scaleX(0)",
                transition: reduced ? "none" : `transform 0.4s ease ${0.2 + i * 0.06}s`,
              }}
            />
          </span>
        ))}
        <span
          className="eyebrow !text-[10.5px] text-champagne-hi"
          style={{
            opacity: collapsed ? 1 : 0,
            transition: reduced ? "none" : "opacity 0.5s ease 0.7s",
          }}
        >
          — not required for this result
        </span>
      </div>
    </div>
  );
}

/** Small browser-style frame for a real product screen. */
function MiniFrame({ src, alt, label }: { src: string; alt: string; label: string }) {
  return (
    <figure className="shot-frame">
      <div className="frame-bar">
        <span className="frame-dot" />
        <span className="frame-dot" />
        <span className="frame-dot" />
        <span className="eyebrow ml-2 whitespace-nowrap !text-[9.5px] text-ivory/55">{label}</span>
      </div>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        width={1920}
        height={1121}
        className="block w-full object-cover object-top"
        style={{ aspectRatio: "1920 / 1121" }}
      />
    </figure>
  );
}

function FlowArrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 self-center text-champagne max-md:rotate-90"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 12h17M14 5.5 20.5 12 14 18.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Marketing chapter — one piece expanding into exactly four outputs. */
function OutputsGrid() {
  const outputs = [
    {
      src: "./assets/generated/studio-master-yellow.webp",
      alt: "Controlled OPIFICA studio master of the approved yellow-diamond ring",
      label: "Studio master",
      frame: false,
    },
    {
      src: "./assets/generated/campaign-editorial-yellow.webp",
      alt: "Editorial campaign image of the same approved yellow-diamond ring",
      label: "Editorial image",
      frame: false,
    },
    {
      src: "./assets/generated/campaign-worn-yellow.webp",
      alt: "The same yellow-diamond ring worn, as campaign content for social channels",
      label: "Worn content",
      frame: false,
    },
    {
      src: "./assets/generated/quotation-yellow-diamond.webp",
      alt: "Client-ready quotation composed from the approved yellow-diamond ring",
      label: "Quotation",
      frame: false,
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-12 md:items-center">
      <Reveal className="md:col-span-3">
        <figure className="border border-hair-dark bg-nearblack p-[5px]">
          <img
            src="./assets/generated/hero-after-yellow.webp"
            alt="The approved yellow-diamond ring — the single source for every output"
            loading="lazy"
            width={1024}
            height={768}
            className="block w-full"
          />
          <figcaption className="eyebrow px-2 py-2 !text-[9.5px] text-ivory/50">
            One approved piece
          </figcaption>
        </figure>
      </Reveal>
      <div className="hidden md:col-span-1 md:block">
        <FlowArrow />
      </div>
      <div className="grid grid-cols-2 gap-4 md:col-span-8 md:gap-5">
        {outputs.map((o, i) => (
          <Reveal key={o.label} delay={0.08 * i}>
            {o.frame ? (
              <MiniFrame src={o.src} alt={o.alt} label={o.label} />
            ) : (
              <figure>
                <img
                  src={o.src}
                  alt={o.alt}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="block w-full border border-hair-dark object-cover"
                  style={{ aspectRatio: "4 / 3" }}
                />
                <figcaption className="eyebrow mt-2 !text-[9.5px] text-ivory/50">
                  {o.label}
                </figcaption>
              </figure>
            )}
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/** Transition out — three paths joined by one champagne line. */
function TransitionReveal() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useReducedMotion();
  const drawn = reduced || inView;

  return (
    <div className="mt-24 text-center md:mt-32">
      <Reveal>
        <h3 className="text-section mx-auto max-w-[22ch] text-ivory">
          What if all three lived in{" "}
          <span className="serif-accent text-champagne-hi">one simple workflow?</span>
        </h3>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mx-auto mt-6 max-w-[52ch] text-[16.5px] leading-[1.7] text-ivory/68">
          No lost briefs. No scattered assets. No rebuilding the work every time it changes hands.
        </p>
      </Reveal>

      <div className="mx-auto mt-12 max-w-[720px]">
        <div className="grid grid-cols-3">
          {["Photography", "Design", "Marketing"].map((p) => (
            <p key={p} className="eyebrow !text-[11px] text-ivory/70">
              {p}
            </p>
          ))}
        </div>
        <svg
          ref={ref}
          viewBox="0 0 720 150"
          className="mt-3 w-full"
          fill="none"
          aria-hidden="true"
        >
          {["M120 0 C120 70 360 55 360 140", "M360 0 V140", "M600 0 C600 70 360 55 360 140"].map(
            (d) => (
              <path
                key={d}
                d={d}
                stroke="var(--champagne)"
                strokeWidth="1.25"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={drawn ? 0 : 1}
                style={{ transition: reduced ? "none" : "stroke-dashoffset 1.4s ease 0.2s" }}
              />
            ),
          )}
          <circle
            cx="360"
            cy="143"
            r="4.5"
            fill="var(--champagne)"
            opacity={drawn ? 1 : 0}
            style={{ transition: reduced ? "none" : "opacity 0.5s ease 1.4s" }}
          />
        </svg>
        <p className="eyebrow mt-5 !text-[11.5px] text-champagne-hi">One OPIFICA project</p>
      </div>
    </div>
  );
}

export function Bottlenecks() {
  return (
    <section className="bg-nearblack py-[72px] md:py-[110px]">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <Reveal>
          <p className="eyebrow text-champagne">Three creative bottlenecks</p>
          <h2 className="text-section mt-5 max-w-[26ch] text-ivory">
            Three jobs every jewellery business needs.{" "}
            <span className="serif-accent text-champagne-hi">
              Three workflows that are still too difficult.
            </span>
          </h2>
        </Reveal>

        <div className="mt-16 space-y-24 md:mt-20 md:space-y-32">
          {/* CHAPTER 01 — PHOTOGRAPHY */}
          <ChapterShell
            chapter={{
              id: "photography",
              label: "01 / Photography",
              heading: "Professional product shots should not require a full studio every time.",
              problem:
                "Jewellery is difficult to photograph. Lighting, reflections, equipment, setup and retouching quickly turn one image into an expensive production.",
              answer:
                "Start with an iPhone and the piece. Photograph it wherever you are, then use OPIFICA to direct the light, background and finish into a professional-looking result in seconds.",
              bigLine: "An iPhone. The piece. Opifica.",
            }}
          >
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <EquipmentCollapse />
              </div>
              <div className="md:col-span-7">
                <CompareSlider interactionEvent="bottleneck_photography_compared" />
              </div>
            </div>
          </ChapterShell>

          {/* CHAPTER 02 — DESIGN */}
          <ChapterShell
            chapter={{
              id: "design",
              label: "02 / Design",
              heading: "Do not let the next great piece stay trapped in your head.",
              problem:
                "Inspiration is scattered. New concepts take time to explain. A promising sketch may never become visible enough to develop, share or sell.",
              answer:
                "Research new directions, work from an image that inspires you, explore a new concept or sketch exactly what is in your head. OPIFICA helps turn the starting point into something you can see, refine and present.",
              bigLine: "Find it. Sketch it. Shape it. See it.",
            }}
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-stretch md:gap-5">
              <Reveal className="md:w-[31%]">
                <figure>
                  <img
                    src="./assets/generated/reference-stone.webp"
                    alt="The loose emerald-cut stone that starts the new design"
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="block w-full border border-hair-dark object-cover"
                    style={{ aspectRatio: "1920 / 1121" }}
                  />
                  <figcaption className="mt-3">
                    <span className="eyebrow block !text-[9.5px] text-champagne/85">
                      Step 1 — Start with what you have
                    </span>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ivory/60">
                      Photograph the stone or the piece, or save a reference
                      from Discover. It becomes the brief inside your project.
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
              <FlowArrow />
              <Reveal delay={0.1} className="md:w-[31%]">
                <figure>
                  <img
                    src="./assets/generated/designer-sketch.webp"
                    alt="The designer's own pencil sketch of the new piece"
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="block w-full border border-hair-dark object-cover"
                    style={{ aspectRatio: "1920 / 1121" }}
                  />
                  <figcaption className="mt-3">
                    <span className="eyebrow block !text-[9.5px] text-champagne/85">
                      Step 2 — Give OPIFICA the idea
                    </span>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ivory/60">
                      Upload your own drawing in Sketch, or describe the
                      concept in Create. OPIFICA turns it into realistic
                      design directions you can react to.
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
              <FlowArrow />
              <Reveal delay={0.2} className="md:w-[31%]">
                <figure>
                  <img
                    src="./assets/generated/studio-master.webp"
                    alt="A realistic approved jewellery visual developed from the starting point"
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="block w-full border border-hair-dark object-cover"
                    style={{ aspectRatio: "1920 / 1121" }}
                  />
                  <figcaption className="mt-3">
                    <span className="eyebrow block !text-[9.5px] text-champagne/85">
                      Step 3 — Refine and approve
                    </span>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ivory/60">
                      Adjust stone, metal and setting, ask for revisions, then
                      approve the version you want to develop and present.
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            </div>
            <p className="eyebrow mt-6 !text-[10.5px] !normal-case !tracking-[0.06em] text-ivory/45">
              Your decisions stay visible — {DECISIONS.join(" · ")}
            </p>
          </ChapterShell>

          {/* CHAPTER 03 — DIGITAL MARKETING */}
          <ChapterShell
            chapter={{
              id: "marketing",
              label: "03 / Digital marketing",
              heading: "One piece should give your marketer more than one post.",
              problem:
                "Every channel needs new visuals, crops, stories and formats. Producing enough high-quality content takes time internally and costs money externally.",
              answer:
                "Start with one approved piece. Turn it into campaign imagery, worn content, social formats, launch material and a client-ready quotation without starting again for every output.",
              bigLine: "One piece. An entire content system.",
            }}
          >
            <OutputsGrid />
          </ChapterShell>
        </div>

        <TransitionReveal />
      </div>
    </section>
  );
}
