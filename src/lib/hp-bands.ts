export type HpBand = {
  slug: string;
  label: string;
  min: number;
  max: number;
  shortLabel: string;
  /** Unique intro copy for the band landing page */
  intro: string;
  useCases: string;
  faqs: { q: string; a: string }[];
};

export const HP_BANDS: HpBand[] = [
  {
    slug: "under-15-hp",
    label: "Up to 9.9 HP",
    shortLabel: "Up to 9.9",
    min: 0,
    max: 14.99,
    intro:
      "Portable outboards up to 9.9 HP are the engines you can lift onto a transom by hand. They suit tenders, inflatables, small tinnies, canoes and sailboat auxiliaries. Most are tiller-steered with manual start, and the lightest models carry integral fuel tanks. In this range shaft length matters more than people expect: a short-shaft motor on a deep-transom dinghy will cavitate, while a long shaft on a shallow inflatable drags.",
    useCases: "Tenders, inflatables, small tinnies, kayaks and canoes, sailboat auxiliaries, trolling.",
    faqs: [
      {
        q: "Can I carry a 9.9 HP outboard on my own?",
        a: "Most 9.9 HP four-strokes weigh between 37 and 45 kg, so they can be lifted by one fit adult but are awkward. Engines from 2.3 to 6 HP (roughly 13 to 27 kg) are much easier to handle. Check the weight figure on each listing.",
      },
      {
        q: "Short or long shaft for an inflatable?",
        a: "Most inflatables and small tinnies use a 15-inch short shaft. Measure from the top of the transom to the bottom of the hull at the centre line; if it is 15 to 17 inches choose short, 20 to 22 inches choose long. Our shaft-length guide walks through it.",
      },
      {
        q: "Do you sell electric outboards in this range?",
        a: "When we have them in stock they appear here with the stroke listed as Electric. Filter by stroke to see only electric models.",
      },
      {
        q: "Is a 2.5 HP enough for a tender?",
        a: "For a 2.4 to 2.8 metre tender with one or two people, a 2.5 to 4 HP is adequate for harbour speeds. If you want to plane with two adults you will need 6 to 9.9 HP and a hull rated for it.",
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
      "The 15 to 35 HP class is the workhorse range for tinnies, punts, small centre consoles and inflatable RIBs up to about 4.5 metres. These engines can be tiller or remote steered, come in manual or electric start, and this is where power tilt starts to appear as an option. A 20 to 30 HP engine on a 4 metre aluminium boat is one of the most popular combinations we are asked about.",
    useCases: "Tinnies 3.6–4.8 m, small RIBs, punts, estuary fishing boats, hire fleets.",
    faqs: [
      {
        q: "Tiller or remote steering for a 20 to 35 HP?",
        a: "Tiller steering is simpler, cheaper and keeps the boat open. Remote steering (side console or centre console) suits longer trips and boats over about 4 metres. Many engines in this range can be converted between the two with a kit, so tell us what your boat has.",
      },
      {
        q: "Manual or electric start?",
        a: "Electric start adds a battery and wiring but is far more convenient, and it is usually required if you want power tilt. Manual start is lighter and has nothing to go flat. Many listings here are available in both.",
      },
      {
        q: "What is the maximum horsepower for my boat?",
        a: "Every boat has a builder's plate or capacity label with a maximum rated horsepower. Never exceed it. If your plate says 30 HP, a 25 or 30 HP engine is the right place to start.",
      },
      {
        q: "Do used engines in this range come with a warranty?",
        a: "Each listing states who honours the warranty and for how long. Reconditioned engines carry the workshop warranty described on the listing; used engines are described honestly with their hours where known.",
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
      "Between 40 and 100 HP you move into remote-steered, electric-start engines with power trim and tilt as standard on most models. This range powers 4.5 to 5.8 metre fibreglass runabouts, plate-aluminium fishing boats, bowriders and larger RIBs. Shaft length is almost always 20-inch long, with 25-inch on deeper transoms. Weight is worth comparing closely: a modern 60 HP four-stroke can weigh less than an older 50.",
    useCases: "Runabouts 4.5–5.8 m, plate boats, bowriders, RIBs, family ski boats at the upper end.",
    faqs: [
      {
        q: "Is a 60 HP or 70 HP enough to ski behind?",
        a: "On a light 4.5 to 5 metre hull a 60 to 70 HP will pull a single adult skier. For wakeboarding or two skiers, look at 90 HP and above and check your hull's rating.",
      },
      {
        q: "Will I need new controls and gauges?",
        a: "Usually yes when changing brands, and sometimes when changing models within a brand. Tell us what your boat currently runs and we will quote the rigging you need, not just the engine.",
      },
      {
        q: "20-inch or 25-inch shaft?",
        a: "Most trailer boats in this size use a 20-inch (long) shaft. If your transom measures 24 to 26 inches you need a 25-inch (X-long). See the shaft-length guide for how to measure.",
      },
      {
        q: "Do you take trade-ins on the old engine?",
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
      "The 115 to 200 HP range covers serious offshore fishing boats, 5.8 to 7 metre cabin boats, pontoon boats and performance bowriders. Almost everything here is remote steered with power trim, digital or mechanical controls, and 20 or 25-inch shafts. Gearcase choice, propeller selection and whether your boat is set up for mechanical or digital throttle and shift are the main things we need to know to quote accurately.",
    useCases: "Offshore fishing boats, 5.8–7 m cabin and half-cabin boats, pontoons, large bowriders.",
    faqs: [
      {
        q: "Mechanical or digital controls?",
        a: "If your boat has existing mechanical cables you can usually keep them with a mechanical-shift engine. Digital (fly-by-wire) controls require the matching helm hardware. We quote both options where the engine supports them.",
      },
      {
        q: "What transom bracket and bolt pattern do these use?",
        a: "Engines in this range use the industry-standard BIA bolt pattern, so most hulls built for this horsepower will accept them. We confirm fit before quoting.",
      },
      {
        q: "Does the price include fitting?",
        a: "Prices shown are for the engine as described in the listing. Fitting, rigging, controls, propeller and water testing are quoted separately in your written quote so there are no surprises.",
      },
      {
        q: "Do you ship engines this size?",
        a: "Engines are crated and sent by freight to most areas. See the delivery policy for details, and include your postcode in the enquiry for a freight estimate.",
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
      "From 225 HP upwards you are powering large offshore boats, performance hulls and twin or triple installations. Counter-rotating gearcases, 25 and 30-inch shafts, digital controls and joystick-ready systems are the norm. These engines are rarely a straight swap: rigging, batteries, steering and fuel delivery all need to be matched. Every enquiry at this level gets a detailed written quote covering the whole installation.",
    useCases: "Offshore sportfishing, 7–11 m hulls, twin and triple rigs, performance and commercial vessels.",
    faqs: [
      {
        q: "Do you supply counter-rotation engines for twin rigs?",
        a: "Yes. Listings show rotation as Standard or Counter. For a twin installation you will normally need one of each; tell us which side you are replacing.",
      },
      {
        q: "Can I replace just one engine of a pair?",
        a: "Sometimes, if the same model is still available with compatible controls and gearcase ratio. More often we recommend matching the pair. Send us the existing engine's model code and we will advise.",
      },
      {
        q: "What shaft length do these come in?",
        a: "Most are available in 25-inch (X-long) and 30-inch (XX-long), with some 35-inch options for very high transoms. Your boat builder's specification is the place to start.",
      },
      {
        q: "How long is the lead time?",
        a: "Each listing shows real stock status. Engines listed as available to order display the current lead time from the distributor, which we confirm in your quote.",
      },
    ],
  },
];

export function findBand(slug: string): HpBand | undefined {
  return HP_BANDS.find((b) => b.slug === slug);
}

/** Old band URLs, kept as permanent redirects. */
export const LEGACY_BAND_REDIRECTS: Record<string, string> = {
  "2-5-to-9-9-hp": "under-15-hp",
  "15-to-30-hp": "15-to-35-hp",
  "40-to-90-hp": "40-to-100-hp",
  "225-to-450-hp": "225-hp-and-over",
};

export function bandForHp(hp: number): HpBand | undefined {
  return HP_BANDS.find((b) => hp >= b.min && hp <= b.max);
}

/** Parses "15-to-30-hp" into { min: 15, max: 30 } */
export function parseBandSlug(slug: string): { min: number; max: number } | null {
  const m = /^(\d+(?:-\d+)?)-to-(\d+(?:-\d+)?)-hp$/.exec(slug);
  if (!m) return null;
  const min = Number(m[1].replace("-", "."));
  const max = Number(m[2].replace("-", "."));
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) return null;
  return { min, max };
}
