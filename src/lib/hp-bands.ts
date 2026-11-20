export type HpBand = {
  slug: string;
  label: string;
  min: number;
  max: number;
  shortLabel: string;
  /** Unique intro copy for the band landing page */
  intro: string;
  /** Short list of typical boats and uses, written to follow "suits …" */
  useCases: string;
  faqs: { q: string; a: string }[];
};

// Bands are contiguous so every engine (e.g. 2.3, 35 or 100 HP) belongs to exactly one.
export const HP_BANDS: HpBand[] = [
  {
    slug: "under-15-hp",
    label: "Up to 9.9 HP",
    shortLabel: "Up to 9.9",
    min: 0,
    max: 14.99,
    intro:
      "Portable outboards up to 9.9 HP are the engines you can lift onto a transom by hand. They suit dinghies, inflatables, small jon boats, canoes and sailboat auxiliaries. Most are tiller steered with a pull start, and the lightest models carry a built-in fuel tank. Shaft length matters more than people expect at this size: a short shaft on a high transom will ventilate, while a long shaft on a low inflatable transom drags.",
    useCases: "dinghies and tenders, inflatables, small jon boats, canoes, sailboat auxiliaries and trolling",
    faqs: [
      {
        q: "Can one person carry a 9.9 HP outboard?",
        a: "Most 9.9 HP four-strokes weigh roughly 80 to 100 lb, so one fit adult can lift one, but it is awkward. Engines from 2.3 to 6 HP weigh about 30 to 60 lb and are much easier to handle. Ask us for the weight of a specific engine.",
      },
      {
        q: "Short or long shaft for an inflatable?",
        a: "Most inflatables and small dinghies take a 15-inch short shaft. Measure from the top of the transom to the bottom of the hull at the center line. About 15 inches means short shaft; about 20 inches means long shaft. Our shaft-length guide walks you through it.",
      },
      {
        q: "Is 9.9 HP the limit for some lakes?",
        a: "Some lakes and reservoirs set horsepower limits, and 9.9 HP is a common cut-off. Check the rules where you boat; we can recommend the strongest engine that keeps you legal.",
      },
      {
        q: "Is a 2.5 HP enough for a dinghy?",
        a: "For an 8 to 9 ft dinghy with one or two people, 2.3 to 4 HP is fine for harbor speeds. If you want to get a light inflatable on plane with two adults, you will need around 6 to 9.9 HP and a hull rated for it.",
      },
    ],
  },
  {
    slug: "15-to-35-hp",
    label: "15 – 35 HP",
    shortLabel: "15–35",
    min: 15,
    max: 39.99,
    intro:
      "The 15 to 35 HP class is the workhorse range for jon boats, small aluminum fishing boats, skiffs and inflatable RIBs up to about 16 ft. These engines come tiller or remote steered, with pull or electric start, and this is where power trim and tilt starts to appear. A 20 to 30 HP on a 14 to 16 ft aluminum boat is one of the most popular set-ups we are asked about.",
    useCases: "jon boats, 12–16 ft aluminum fishing boats, skiffs, small RIBs and river boats",
    faqs: [
      {
        q: "Tiller or remote steering for a 20 to 35 HP?",
        a: "Tiller steering is simpler, cheaper and keeps the boat open. Remote steering from a side or center console suits longer runs and boats over about 14 ft. Tell us what your boat has and we will quote the right version.",
      },
      {
        q: "Pull start or electric start?",
        a: "Electric start adds a battery and wiring but is far more convenient, and it is usually needed for power tilt. Pull start is lighter and has nothing to go flat.",
      },
      {
        q: "What is the maximum horsepower for my boat?",
        a: "Your boat's capacity plate shows its maximum rated horsepower. Never exceed it. If your plate says 30 HP, a 25 or 30 HP engine is the right place to start.",
      },
      {
        q: "What does a jet outboard do?",
        a: "Jet outboards replace the propeller with an enclosed pump, so they can run in very shallow, rocky rivers. They give less thrust than a prop engine of the same rating, so most people choose one size up.",
      },
    ],
  },
  {
    slug: "40-to-100-hp",
    label: "40 – 100 HP",
    shortLabel: "40–100",
    min: 40,
    max: 114.99,
    intro:
      "Between 40 and 100 HP you move into remote-steered, electric-start engines, most with power trim and tilt. This range powers 16 to 19 ft runabouts, aluminum fishing boats, lighter bay boats, pontoons and larger RIBs. Shaft length is usually 20-inch, with 25-inch for higher transoms and many pontoons. High-thrust versions are a popular choice for pontoons.",
    useCases: "16–19 ft runabouts, aluminum fishing boats, pontoons, bay boats and larger RIBs",
    faqs: [
      {
        q: "What size engine for a pontoon boat?",
        a: "Most 18 to 22 ft pontoons run 60 to 115 HP, and high-thrust models are worth considering for heavier boats. Check the pontoon's capacity plate and tell us how many people you usually carry.",
      },
      {
        q: "Will I need new controls and gauges?",
        a: "Usually yes when changing brands, and sometimes when changing models within a brand. Tell us what your boat runs now and we will quote everything you need, not just the engine.",
      },
      {
        q: "20-inch or 25-inch shaft?",
        a: "Most trailer boats in this range use a 20-inch shaft. If your transom measures about 25 inches you need a 25-inch (X-long). See the shaft-length guide for how to measure.",
      },
      {
        q: "Do you take trade-ins?",
        a: "Ask in your enquiry and include the make, model, year and hours of your current engine. We will tell you honestly whether it has trade value.",
      },
    ],
  },
  {
    slug: "115-to-200-hp",
    label: "115 – 200 HP",
    shortLabel: "115–200",
    min: 115,
    max: 224.99,
    intro:
      "The 115 to 200 HP range covers bass and bay boats, center consoles, 19 to 23 ft fishing boats, larger pontoons and bowriders. Almost everything here is remote steered with power trim and either mechanical or digital controls, on 20 or 25-inch shafts. Your boat's current controls, the propeller and the shaft length are the main things we need to know to quote accurately.",
    useCases: "bass and bay boats, 19–23 ft center consoles, large pontoons and bowriders",
    faqs: [
      {
        q: "Mechanical or digital controls?",
        a: "If your boat has mechanical cables you can usually keep them with a mechanical engine. Digital (drive-by-wire) engines need matching digital controls at the helm. We quote both where the engine supports them.",
      },
      {
        q: "Will it bolt onto my transom?",
        a: "Engines in this range use the industry-standard mounting pattern, so most hulls rated for this power accept them. We confirm fit before quoting.",
      },
      {
        q: "Does the price include installation?",
        a: "Prices are for the engine as described. Rigging, controls, propeller and water testing are quoted separately in your written quote, so there are no surprises.",
      },
      {
        q: "Do you ship engines this size?",
        a: "Engines are crated and shipped by freight. Include your ZIP code in the enquiry for a freight quote, or collect from us in Florence, Alabama.",
      },
    ],
  },
  {
    slug: "225-hp-and-over",
    label: "225 HP and over",
    shortLabel: "225+",
    min: 225,
    max: 1000,
    intro:
      "From 225 HP upwards you are powering large center consoles, offshore fishing boats, performance hulls and twin or triple installations. Counter-rotating gearcases, 25 and 30-inch shafts and digital controls are the norm. These engines are rarely a straight swap: rigging, batteries, steering and fuel delivery all need matching, so every enquiry gets a detailed written quote covering the whole installation.",
    useCases: "offshore center consoles, 24 ft and larger fishing boats, twin and triple rigs and commercial boats",
    faqs: [
      {
        q: "Do you supply counter-rotation engines for twin rigs?",
        a: "Yes, where available. For a twin installation you will normally need one standard and one counter-rotating engine. Tell us which side you are replacing.",
      },
      {
        q: "Can I replace just one engine of a pair?",
        a: "Sometimes, if a compatible model is still available. More often we recommend matching the pair. Send us the existing engine's model code and we will advise.",
      },
      {
        q: "What shaft length do these come in?",
        a: "Most come in 25-inch (X-long) and 30-inch (XX-long), with some 35-inch options for very high transoms. Your boat builder's specification is the place to start.",
      },
      {
        q: "How long is the lead time?",
        a: "Each listing shows its stock status. If an engine is available to order, we confirm the current lead time in your quote.",
      },
    ],
  },
];

export function findBand(slug: string): HpBand | undefined {
  return HP_BANDS.find((b) => b.slug === slug);
}

/** Old band URLs, kept as permanent redirects (see next.config.ts). */
export const LEGACY_BAND_REDIRECTS: Record<string, string> = {
  "2-5-to-9-9-hp": "under-15-hp",
  "15-to-30-hp": "15-to-35-hp",
  "40-to-90-hp": "40-to-100-hp",
  "225-to-450-hp": "225-hp-and-over",
};

export function bandForHp(hp: number): HpBand | undefined {
  return HP_BANDS.find((b) => hp >= b.min && hp <= b.max);
}

/** Parses "15-to-35-hp" into { min: 15, max: 35 } */
export function parseBandSlug(slug: string): { min: number; max: number } | null {
  const m = /^(\d+(?:-\d+)?)-to-(\d+(?:-\d+)?)-hp$/.exec(slug);
  if (!m) return null;
  const min = Number(m[1].replace("-", "."));
  const max = Number(m[2].replace("-", "."));
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) return null;
  return { min, max };
}
