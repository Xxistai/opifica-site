import { Reveal } from "../lib/Reveal";
import { track, useViewEvent } from "../lib/analytics";
import { APP_URL, DEMO_URL, PRICING_CONFIG } from "../lib/config";

/**
 * SECTION 7 — Simple pricing.
 * Three ascending editorial planes: Creator accessible, Pro dominant,
 * Company expansive. All copy and numbers come from PRICING_CONFIG.
 * No credit top-up economics on the homepage.
 */

type Tier = (typeof PRICING_CONFIG.tiers)[number];

function tierHref(tier: Tier) {
  return tier.id === "company" ? DEMO_URL : APP_URL;
}

function onTierClick(tier: Tier) {
  track("pricing_plan_selected", { plan: tier.id });
  if (tier.id === "company") {
    track("demo_requested", { location: "pricing" });
  } else {
    track("signup_started", { location: `pricing_${tier.id}` });
  }
}

function TierPlane({ tier, index }: { tier: Tier; index: number }) {
  const dominant = tier.recommended;

  return (
    <Reveal delay={index * 0.08} className="flex">
      <div
        className={`flex w-full flex-col border p-8 md:p-10 ${
          dominant
            ? "border-champagne/40 bg-nearblack text-ivory md:-mt-10 md:mb-[-8px] md:pt-14"
            : "border-hair-light bg-transparent text-graphite"
        }`}
      >
        <div className="flex items-baseline justify-between gap-4">
          <h3
            className={`text-[22px] font-medium tracking-[-0.01em] ${
              dominant ? "text-ivory" : "text-graphite"
            }`}
          >
            {tier.name}
          </h3>
          {dominant && <span className="eyebrow !text-[10.5px] text-champagne-hi">Recommended</span>}
        </div>

        <p className="mt-7 flex items-baseline gap-2">
          <span
            className={`text-[34px] font-medium tracking-[-0.02em] md:text-[38px] ${
              dominant ? "text-ivory" : "text-graphite"
            }`}
          >
            {tier.price}
          </span>
          <span className={`text-[14px] ${dominant ? "text-ivory/55" : "text-graphite-muted"}`}>
            {tier.period}
          </span>
        </p>
        <p className={`eyebrow mt-2 !text-[11px] ${dominant ? "text-champagne-hi" : "text-[#8a6f3c]"}`}>
          {tier.credits}
        </p>

        <p className={`mt-6 text-[15px] leading-[1.6] ${dominant ? "text-ivory/72" : "text-graphite-muted"}`}>
          {tier.audience}
        </p>

        <ul
          className={`mt-7 flex-1 space-y-3 border-t pt-7 ${
            dominant ? "border-[rgba(244,240,230,0.16)]" : "border-hair-light"
          }`}
        >
          {tier.features.map((f) => (
            <li
              key={f}
              className={`flex gap-3 text-[15px] leading-[1.5] ${
                dominant ? "text-ivory/80" : "text-graphite"
              }`}
            >
              <span aria-hidden="true" className={dominant ? "text-champagne" : "text-[#8a6f3c]"}>
                —
              </span>
              {f}
            </li>
          ))}
        </ul>

        <a
          href={tierHref(tier)}
          onClick={() => onTierClick(tier)}
          className={`mt-9 justify-center ${dominant ? "btn btn-primary" : "btn btn-ghost-light"}`}
        >
          {tier.cta}
        </a>
      </div>
    </Reveal>
  );
}

export function Pricing() {
  const ref = useViewEvent<HTMLElement>("pricing_viewed");

  return (
    <section id="pricing" ref={ref} className="bg-paper py-[72px] text-graphite md:py-[110px]">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-10">
          <div className="md:col-span-6">
            <Reveal>
              <p className="eyebrow text-[#8a6f3c]">{PRICING_CONFIG.eyebrow}</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="text-block mt-5 text-graphite">
                Membership gives you the workspace.{" "}
                <span className="serif-accent text-[#8a6f3c]">Credits power the output.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.16} className="md:col-span-6">
            <p className="max-w-[58ch] text-[16px] leading-[1.65] text-graphite-muted md:pb-1 md:text-[17px]">
              {PRICING_CONFIG.supportingLine}
            </p>
          </Reveal>
        </div>

        {/* Three ascending editorial planes */}
        <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-3 md:items-stretch">
          {PRICING_CONFIG.tiers.map((tier, i) => (
            <TierPlane key={tier.id} tier={tier} index={i} />
          ))}
        </div>

        <Reveal>
          <p className="eyebrow mt-12 !text-[10.5px] text-graphite-muted md:mt-14">
            {PRICING_CONFIG.note}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
