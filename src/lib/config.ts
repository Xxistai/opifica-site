/**
 * Central site configuration.
 *
 * UPDATE HERE when production URLs or launch packaging change — every CTA,
 * plan card, price and estimator assumption on the site reads from this file.
 */

/** Destination for "Sign in" and the primary CTA. */
export const APP_URL = "#start"; // TODO: replace with the real app URL, e.g. "https://app.opifica.ai"

/** Destination for "Book a demonstration" and company-plan enquiries. */
export const DEMO_URL = "#demo"; // TODO: replace with the real booking URL, e.g. "https://cal.com/opifica/demo"

/**
 * Primary CTA label.
 * Use "Start creating" while self-service access is live.
 * Switch to "Get early access" if the product moves to controlled access.
 */
export const PRIMARY_CTA_LABEL = "Start creating";

/**
 * All public pricing lives in this one object — indicative launch packaging.
 * Change prices, credits or bullets here without touching components.
 */
export const PRICING_CONFIG = {
  note: "Indicative launch packaging.",
  eyebrow: "Start small. Create more as you need it.",
  headline: "Membership gives you the workspace. Credits power the output.",
  supportingLine: "Customers buy useful creative outcomes—not raw AI tokens.",
  tiers: [
    {
      id: "creator",
      name: "Creator",
      price: "US$19.99",
      period: "/ month",
      credits: "250 credits included",
      audience: "For individual jewellers exploring AI-assisted creation.",
      features: ["Discover · Create · Studio", "Projects · Briefs · Library"],
      cta: "Start creating",
      recommended: false,
    },
    {
      id: "pro",
      name: "Pro",
      price: "US$49.99",
      period: "/ month",
      credits: "1,000 credits included",
      audience: "For professionals producing commercial work.",
      features: [
        "Everything in Creator",
        "Trends · Sketch · Social · Quote",
        "High-resolution and batch output",
      ],
      cta: "Go Pro",
      recommended: true,
    },
    {
      id: "company",
      name: "Company",
      price: "From US$299",
      period: "/ month",
      credits: "6,000 pooled credits included",
      audience: "For jewellery businesses working as one team.",
      features: [
        "Unlimited collaborators",
        "Shared company memory",
        "Approvals, permissions and usage controls",
      ],
      cta: "Book a demonstration",
      recommended: false,
    },
  ],
} as const;

/**
 * Image-based time + cost estimator — all planning assumptions in one
 * editable object. The estimator is deterministic and fully client-side:
 * the visitor's image never leaves the browser, there are no API calls,
 * no currency conversion and no persistence beyond the current session.
 */
export const VALUE_ESTIMATOR_CONFIG = {
  outputs: [
    {
      id: "photo",
      name: "Polished product photograph",
      description: "One controlled, catalogue-ready product image.",
      traditionalLow: 4,
      traditionalHigh: 8,
      opificaLow: 0.25,
      opificaHigh: 0.75,
      credits: "10 credits",
      creditsMax: 10,
      people: "Photographer, retoucher and coordination between them",
      equipment: "Studio space, macro lens, lighting and tethering rig",
      process: "Booking, shooting, retouching and delivery hand-offs",
      stages: ["Brief", "Set-up", "Shoot", "Retouch", "Delivery"],
    },
    {
      id: "design",
      name: "Four design directions",
      description: "Developed visual directions from a reference or sketch.",
      traditionalLow: 6,
      traditionalHigh: 16,
      opificaLow: 0.5,
      opificaHigh: 2,
      credits: "5 credits",
      creditsMax: 5,
      people: "Designer or CAD artist plus review cycles",
      equipment: "Design software, sketch scans and reference boards",
      process: "Briefing, drafting, rework and approval rounds",
      stages: ["Brief", "Research", "Sketch", "Develop", "Review"],
    },
    {
      id: "social",
      name: "Five-piece social campaign",
      description: "A coordinated set of stills ready for your channels.",
      traditionalLow: 8,
      traditionalHigh: 20,
      opificaLow: 1,
      opificaHigh: 3,
      credits: "60 credits",
      creditsMax: 60,
      people: "Photographer, designer and a social or content manager",
      equipment: "Studio set, props, editing and layout software",
      process: "Shooting, editing, adapting per channel, scheduling",
      stages: ["Brief", "Shoot", "Edit", "Adapt", "Schedule"],
    },
    {
      id: "video",
      name: "Short-form campaign video",
      description: "One short campaign film built around the piece.",
      traditionalLow: 16,
      traditionalHigh: 40,
      opificaLow: 2,
      opificaHigh: 6,
      credits: "75–150 credits",
      creditsMax: 150,
      people: "Videographer, editor and art direction",
      equipment: "Video kit, set, lighting and a grading suite",
      process: "Planning, shooting, editing, grading, exporting",
      stages: ["Brief", "Set-up", "Shoot", "Edit", "Grade"],
    },
  ],
  /** The OPIFICA side of the comparison matrix — same for every output. */
  opifica: {
    people: "One connected workflow",
    equipment: "iPhone or existing source image",
    process: "One tracked project",
  },
  complexity: [
    { id: "simple", label: "Simple", description: "Product-only, clean background", multiplier: 0.8 },
    {
      id: "standard",
      label: "Standard",
      description: "Directed lighting, art direction or several formats",
      multiplier: 1.0,
    },
    {
      id: "complex",
      label: "Complex",
      description: "Model, custom set, video or extensive finishing",
      multiplier: 1.5,
    },
  ],
  /** 0 revisions → 0.9, 1 revision → 1.0, each additional +0.15, capped. */
  revision: { zero: 0.9, one: 1.0, extraStep: 0.15, cap: 1.6 },
  adjust: {
    outputsPerMonth: { label: "Outputs like this per month", min: 1, max: 100, step: 1, default: 6 },
    hourlyCost: {
      label: "Fully loaded team cost per hour",
      helper: "Salary, employer costs and reasonable overhead per productive hour.",
      min: 10,
      max: 250,
      step: 5,
      default: 35,
    },
    outsideCost: {
      label: "Outside supplier cost per output",
      helper: "Only include costs you genuinely expect to avoid.",
      min: 0,
      max: 10000,
      step: 10,
      default: 0,
    },
    revisions: { label: "Revision rounds", min: 0, max: 5, step: 1, default: 1 },
  },
  /** Display symbol only — the visitor enters their own local costs. */
  currencies: [
    { code: "USD", symbol: "US$" },
    { code: "SGD", symbol: "S$" },
    { code: "GBP", symbol: "£" },
    { code: "EUR", symbol: "€" },
    { code: "HKD", symbol: "HK$" },
  ],
  defaultCurrency: "USD",
  upload: {
    label: "Upload your target image",
    helper: "JPG, PNG or WebP · Maximum 10 MB",
    maxBytes: 10 * 1024 * 1024,
    acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
    exampleSrc: "./assets/generated/hero-before-yellow.webp",
    exampleAlt: "Example everyday phone photograph of a yellow-diamond ring",
    privacyLine:
      "Your image is used only for this comparison and is never added to a public gallery.",
  },
  /** Shown next to the credit requirement whenever it is true for the plan credits. */
  creditsCoveredLine: "Often covered by the credits already included in your plan.",
  /** Smallest plan's included monthly credits — used to decide when the line above is true. */
  smallestPlanCredits: 250,
  disclosure:
    "Illustrative planning estimate based on the output, complexity and costs selected. Actual production time, credit use and results vary by piece, brief, revisions and desired quality. Recovered capacity is not a guaranteed payroll saving. Specialist production may still be appropriate for major campaigns.",
} as const;
