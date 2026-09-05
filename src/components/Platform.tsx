import type { ReactNode } from "react";
import { Reveal } from "../lib/Reveal";
import { useViewEvent } from "../lib/analytics";

/**
 * SECTION — Inside the platform.
 * The full OPIFIC app, broken down by the rooms in its menu:
 * Create (Studio, Sketch, Discover, Create) · Publish (Social, Quotation)
 * · Production (Assets, Costing, Studio 3D) · Trends.
 */

function GroupHeader({ num, name, line }: { num: string; name: string; line: string }) {
  return (
    <Reveal>
      <div className="border-t border-hair-light pt-8 md:flex md:items-baseline md:justify-between">
        <p className="eyebrow accent-on-light">
          {num} — {name}
        </p>
        <p className="mt-2 text-[14.5px] text-graphite-muted md:mt-0">{line}</p>
      </div>
    </Reveal>
  );
}

function ModuleText({
  num,
  name,
  tag,
  children,
  bullets,
}: {
  num: string;
  name: string;
  tag: string;
  children: ReactNode;
  bullets?: string[];
}) {
  return (
    <div>
      <p className="eyebrow !text-[10px] text-graphite-muted">{num}</p>
      <h3 className="mt-3 text-[26px] leading-tight text-graphite md:text-[30px]">
        {name} <span className="serif-accent accent-on-light">— {tag}.</span>
      </h3>
      <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-graphite-muted">{children}</p>
      {bullets && (
        <ul className="mt-5 space-y-2.5">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-3 text-[14.5px] text-graphite">
              <span aria-hidden="true" className="mt-[9px] h-px w-4 shrink-0 bg-champagne" />
              {b}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return <figure className="border border-hair-light bg-ivory p-[5px]">{children}</figure>;
}

export function Platform() {
  const viewRef = useViewEvent<HTMLElement>("platform_section_viewed");

  return (
    <section id="how-it-works" ref={viewRef} className="bg-paper py-[72px] text-graphite md:py-[110px]">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Section header */}
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <p className="eyebrow accent-on-light">Inside the platform</p>
            <h2 className="text-section mt-5 max-w-[20ch]">
              One studio. <span className="serif-accent accent-on-light">Ten rooms.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5">
            <p className="max-w-[46ch] text-[16.5px] leading-[1.7] text-graphite-muted md:mb-1">
              OPIFIC follows a piece through its whole life — research, design, photography,
              publishing, pricing, production. These are the rooms, exactly as they appear in the
              app.
            </p>
          </Reveal>
        </div>

        {/* ————— 01 · CREATE ————— */}
        <div className="mt-16 md:mt-20">
          <GroupHeader num="01" name="Create" line="Where a piece is imagined, drawn and mastered." />

          {/* Studio */}
          <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-center">
            <Reveal className="md:col-span-7">
              <Frame>
                <div className="grid grid-cols-2 gap-[5px]">
                  <img
                    src="./assets/generated/fidelity-before.webp"
                    alt="A real ring, photographed on a phone"
                    loading="lazy"
                    className="block w-full object-cover"
                    style={{ aspectRatio: "5 / 4" }}
                  />
                  <img
                    src="./assets/generated/fidelity-after.webp"
                    alt="The same ring as a controlled OPIFIC studio master"
                    loading="lazy"
                    className="block w-full object-cover"
                    style={{ aspectRatio: "5 / 4" }}
                  />
                </div>
                <figcaption className="flex justify-between px-1 pb-0.5 pt-2.5">
                  <span className="eyebrow !text-[10px] text-graphite-muted">The phone photo</span>
                  <span className="eyebrow !text-[10px] accent-on-light">The studio master</span>
                </figcaption>
              </Frame>
              <div className="mt-2" />
              <Frame>
                <img
                  src="./assets/ui/ui-studio-strip.webp"
                  alt="Recent retouches inside Studio — strict and enhanced modes"
                  loading="lazy"
                  className="block w-full"
                />
              </Frame>
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-5">
              <ModuleText
                num="01"
                name="Studio"
                tag="retouch a real photograph"
                bullets={[
                  "Strict & enhanced retouch modes",
                  "True-to-piece geometry, stones and metal",
                  "The same engine behind the demo below",
                ]}
              >
                Upload a phone photo of a real piece. Studio returns a controlled, catalogue-grade
                product master that stays true to the jewellery — every facet, every prong, every
                stone where it should be.
              </ModuleText>
            </Reveal>
          </div>

          {/* Sketch */}
          <div className="mt-14 grid gap-8 md:mt-20 md:grid-cols-12 md:items-center">
            <Reveal className="order-2 md:order-1 md:col-span-5">
              <ModuleText
                num="02"
                name="Sketch"
                tag="from drawing to render"
                bullets={[
                  "Reads pencil, CAD and technical drawings",
                  "Keeps proportions and stone layout",
                  "Client-ready in one pass",
                ]}
              >
                A pencil sketch, a CAD screenshot, a scan from the workbench — Sketch turns it into
                a photorealistic render your client can react to before anything is made.
              </ModuleText>
            </Reveal>
            <Reveal delay={0.1} className="order-1 md:order-2 md:col-span-7">
              <Frame>
                <div className="grid grid-cols-2 gap-[5px]">
                  <img
                    src="./assets/generated/designer-sketch.webp"
                    alt="A jeweller's pencil sketch of an emerald-cut three-stone ring"
                    loading="lazy"
                    className="block w-full object-cover"
                    style={{ aspectRatio: "5 / 4" }}
                  />
                  <img
                    src="./assets/generated/sketch-render.webp"
                    alt="The same design as a photorealistic OPIFIC render"
                    loading="lazy"
                    className="block w-full object-cover"
                    style={{ aspectRatio: "5 / 4" }}
                  />
                </div>
                <figcaption className="flex justify-between px-1 pb-0.5 pt-2.5">
                  <span className="eyebrow !text-[10px] text-graphite-muted">The drawing</span>
                  <span className="eyebrow !text-[10px] accent-on-light">The render</span>
                </figcaption>
              </Frame>
            </Reveal>
          </div>

          {/* Discover + Create */}
          <div className="mt-14 grid gap-8 md:mt-20 md:grid-cols-2">
            <Reveal>
              <Frame>
                <img
                  src="./assets/generated/reference-board.webp"
                  alt="A Discover reference board — four curated jewellery directions"
                  loading="lazy"
                  className="block w-full object-cover"
                  style={{ aspectRatio: "4 / 3" }}
                />
              </Frame>
              <div className="mt-6">
                <ModuleText num="03" name="Discover" tag="a curated horizon">
                  A moodboard that never runs dry. Discover assembles reference boards around a
                  stone, a motif or a mood — save what is close to your vision and carry it
                  straight into Create.
                </ModuleText>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <Frame>
                <img
                  src="./assets/ui/ui-create-concepts.webp"
                  alt="Recent concepts inside Create — earrings, necklaces and rings across metals and stones"
                  loading="lazy"
                  className="block w-full object-cover object-left"
                  style={{ aspectRatio: "4 / 3" }}
                />
              </Frame>
              <div className="mt-6">
                <ModuleText num="04" name="Create" tag="reference into concepts">
                  Combine references — a stone, a silhouette, a client's inspiration — into
                  original concepts, then generate controlled variations across metals, stones and
                  settings. Every result lands in your library.
                </ModuleText>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ————— 02 · PUBLISH ————— */}
        <div className="mt-16 md:mt-24">
          <GroupHeader num="02" name="Publish" line="Where finished work goes out — to clients and the feed." />

          {/* Social */}
          <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-center">
            <Reveal className="md:col-span-7">
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-7">
                  <figure className="h-full border border-hair-light bg-ivory p-[5px]">
                    <img
                      src="./assets/ui/ui-market-gallery.webp"
                      alt="The Social gallery in the app — product and model shots sized for the feed"
                      loading="lazy"
                      className="block h-full w-full object-cover object-top"
                    />
                  </figure>
                </div>
                <div className="col-span-5">
                  <figure className="h-full border border-hair-light bg-ivory p-[5px]">
                    <img
                      src="./assets/generated/campaign-worn-yellow.webp"
                      alt="A worn campaign shot — the exact piece on a photorealistic hand"
                      loading="lazy"
                      className="block h-full w-full object-cover"
                    />
                  </figure>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-5">
              <ModuleText
                num="05"
                name="Social"
                tag="stills & clips for the feed"
                bullets={[
                  "Editorial stills and worn shots on photorealistic models",
                  "Short clips of the exact piece — never a lookalike",
                  "Sized for the feed, ready to post",
                ]}
              >
                Turn a finished render into campaign material. Social builds editorial stills,
                worn shots and short clips from the piece itself, so the jewellery your followers
                see is the jewellery you sell.
              </ModuleText>
            </Reveal>
          </div>

          {/* Quotation */}
          <div className="mt-14 grid gap-8 md:mt-20 md:grid-cols-12 md:items-center">
            <Reveal className="order-2 md:order-1 md:col-span-5">
              <ModuleText
                num="06"
                name="Quotation"
                tag="catalogue-grade quotes"
                bullets={[
                  "Stone breakdowns, metal weights and pricing",
                  "Composed like a page from a maison catalogue",
                  "Exportable as a client-ready PDF",
                ]}
              >
                A quotation should look as considered as the piece it prices. Quotation composes
                client-ready cards from the render, the stones and the numbers — beautiful enough
                to send as-is.
              </ModuleText>
            </Reveal>
            <Reveal delay={0.1} className="order-1 md:order-2 md:col-span-7">
              <div className="border border-hair-light bg-obsidian px-6 py-10 md:px-10 md:py-12">
                <img
                  src="./assets/ui/ui-quotation-card.webp"
                  alt="A finished OPIFIC quotation card for a diamond cluster ring"
                  loading="lazy"
                  className="mx-auto block w-full max-w-[420px]"
                />
              </div>
            </Reveal>
          </div>
        </div>

        {/* ————— 03 · PRODUCTION ————— */}
        <div className="mt-16 md:mt-24">
          <GroupHeader num="03" name="Production" line="Where a concept becomes a piece you can price and make." />

          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {/* Assets */}
            <Reveal>
              <Frame>
                <img
                  src="./assets/ui/ui-library-grid.webp"
                  alt="The Assets library — render storage with filters for sketch renders, concepts, studio finishes and angles"
                  loading="lazy"
                  className="block w-full object-cover object-left"
                  style={{ aspectRatio: "4 / 3" }}
                />
              </Frame>
              <div className="mt-6">
                <ModuleText num="07" name="Assets" tag="every render in one place">
                  Everything you make is saved automatically — sketch renders, concepts, studio
                  finishes, angles. Filter, select, download all.
                </ModuleText>
              </div>
            </Reveal>

            {/* Costing */}
            <Reveal delay={0.08}>
              <div className="border border-hair-light bg-obsidian p-6 text-ivory" style={{ aspectRatio: "4 / 3" }}>
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow !text-[10px] text-ivory/55">Factory costing</span>
                    <span className="eyebrow !text-[10px] text-champagne">Live gold · SGD</span>
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src="./assets/generated/studio-master-yellow.webp"
                      alt=""
                      loading="lazy"
                      className="h-12 w-12 shrink-0 object-cover"
                    />
                    <p className="text-[14px] leading-snug text-ivory/85">
                      Fancy yellow pear cluster ring
                      <span className="block text-[12px] text-ivory/50">18k yellow gold · platinum prongs</span>
                    </p>
                  </div>
                  <dl className="mt-4 flex-1 text-[12.5px]">
                    {[
                      ["Stones", "Pear 1.2 ct ×1 · rose-cut ×24"],
                      ["Est. metal weight", "6.4 g"],
                      ["Gold spot", "Refreshed hourly"],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-baseline justify-between border-t border-white/10 py-2.5">
                        <dt className="text-ivory/50">{k}</dt>
                        <dd className="text-right text-ivory/85">{v}</dd>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                      <dt className="text-ivory/50">Est. production</dt>
                      <dd className="text-right text-[15px] text-champagne-hi">S$2,340 – 2,870</dd>
                    </div>
                  </dl>
                  <p className="mt-2 text-[10.5px] uppercase tracking-[0.14em] text-ivory/35">Illustrative values</p>
                </div>
              </div>
              <div className="mt-6">
                <ModuleText num="08" name="Costing" tag="measure, weigh & price">
                  Costing reads the piece — stone counts and sizes, estimated metal weight — and
                  prices it against live gold rates, so a concept arrives with a production number
                  attached.
                </ModuleText>
              </div>
            </Reveal>

            {/* Studio 3D */}
            <Reveal delay={0.16}>
              <Frame>
                <img
                  src="./assets/generated/studio3d-views.webp"
                  alt="Studio 3D — front, top and side views generated from one photograph of the ring"
                  loading="lazy"
                  className="block w-full bg-white object-contain"
                  style={{ aspectRatio: "4 / 3" }}
                />
                <figcaption className="flex items-center justify-between px-1 pb-0.5 pt-2.5">
                  <span className="eyebrow !text-[10px] text-graphite-muted">Front · Top · Side</span>
                  <span className="flex gap-1.5">
                    {["OBJ", "STL", "GLB"].map((f) => (
                      <span key={f} className="border border-hair-light px-2 py-0.5 text-[10px] tracking-[0.12em] text-graphite">
                        {f}
                      </span>
                    ))}
                  </span>
                </figcaption>
              </Frame>
              <div className="mt-6">
                <ModuleText num="09" name="Studio 3D" tag="photo → views → 3D file">
                  One photograph becomes consistent front, top and side views — then a 3D mesh you
                  can hand to the bench. Export OBJ, STL or GLB.
                </ModuleText>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ————— 04 · TRENDS ————— */}
        <div className="mt-16 md:mt-24">
          <GroupHeader num="04" name="Trends" line="Where the market tells you what to design next." />

          <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-center">
            <Reveal className="md:col-span-7">
              <div className="border border-hair-light bg-obsidian p-[5px]">
                <img
                  src="./assets/ui/ui-research-trends.webp"
                  alt="The Trends dashboard — signal momentum, a momentum-by-saturation strategic map, and rising motifs, gemstones and settings"
                  loading="lazy"
                  className="block w-full"
                />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-5">
              <ModuleText
                num="10"
                name="Trends"
                tag="read the season"
                bullets={[
                  "Top movers across 30 days to a year",
                  "Momentum × saturation strategic map",
                  "Rising motifs, gemstones and settings",
                ]}
              >
                Motifs, gemstones and settings tracked across the market — momentum plotted
                against saturation, so you can see what is rising before it is crowded and design
                into the white space.
              </ModuleText>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
