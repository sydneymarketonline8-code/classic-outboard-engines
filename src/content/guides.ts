export type Guide = {
  slug: string;
  title: string;
  description: string;
  published: string; // ISO date
  readingMinutes: number;
  sections: { heading?: string; paragraphs?: string[]; list?: string[] }[];
  related?: { label: string; href: string }[];
};

/**
 * Buying and ownership guides. General advice only: always defer to the engine
 * manufacturer's owner's manual for model-specific figures.
 */
export const GUIDES: Guide[] = [
  {
    slug: "choosing-horsepower",
    title: "How to choose the right horsepower for your boat",
    description: "Start with your boat's capacity plate, then match power to load, hull type and how you use the boat.",
    published: "2026-11-01",
    readingMinutes: 6,
    sections: [
      {
        paragraphs: [
          "Picking horsepower is the decision that matters most when you buy an outboard. Too little and the boat struggles to plane with a load aboard. Too much and you break the law, void insurance and make the boat dangerous. The right answer sits between those two, and it is usually closer to the top of your boat's rating than people expect.",
        ],
      },
      {
        heading: "1. Read the capacity plate first",
        paragraphs: [
          "Almost every boat has a builder's plate or capacity label near the helm or on the transom. It states the maximum horsepower, the maximum load and the maximum number of people. Never exceed the maximum horsepower. If the plate is missing, the boat builder or a marine surveyor can usually tell you the rating.",
        ],
      },
      {
        heading: "2. Think about load, not just the empty boat",
        paragraphs: [
          "A boat that planes easily with one person and a light fuel load can struggle with four adults, a full tank, an esky and fishing gear. If you regularly carry people or weight, choose an engine at or close to the maximum rating. Running a larger engine at moderate throttle is often more economical and less stressful on the engine than running a smaller one flat out.",
        ],
      },
      {
        heading: "3. Match the engine to how you use the boat",
        list: [
          "Tenders and inflatables: 2.5 to 9.9 HP is normal. Light weight and easy handling matter most.",
          "Tinnies 3.6 to 4.5 m: 15 to 40 HP, depending on the hull rating and whether you need to plane two-up.",
          "Runabouts and plate boats 4.5 to 5.8 m: 50 to 115 HP.",
          "Offshore boats, cabin boats and towing watersports: 115 HP and above, sometimes twin engines.",
          "Displacement hulls and sailboat auxiliaries: modest power with high-thrust propellers is usually better than more horsepower.",
        ],
      },
      {
        heading: "4. Check weight and transom strength",
        paragraphs: [
          "Engine weight varies a lot between models of the same horsepower. A heavier engine changes how the boat sits in the water and puts more load on the transom. On older boats, check the transom for soft spots or cracking before fitting a heavier engine. Each of our listings shows the engine's weight.",
        ],
      },
      {
        heading: "5. Ask us",
        paragraphs: [
          "Send us your boat's make, model, length and the horsepower on its capacity plate, plus how you use it. We will recommend the horsepower range that suits you and quote the options honestly, including when a smaller engine will do the job.",
        ],
      },
    ],
    related: [
      { label: "Shaft length explained", href: "/guides/shaft-length-explained" },
      { label: "2-stroke vs 4-stroke", href: "/guides/2-stroke-vs-4-stroke" },
    ],
  },
  {
    slug: "shaft-length-explained",
    title: "Outboard shaft length explained: how to measure your transom",
    description: "Short, long, X-long or XX-long? Measure your transom height and match it to the right shaft in two minutes.",
    published: "2026-11-01",
    readingMinutes: 4,
    sections: [
      {
        paragraphs: [
          "Shaft length is the distance from the bottom of the engine's mounting bracket to the anti-ventilation plate above the propeller. It has to suit your transom height. If the shaft is too short, the propeller draws air and slips (ventilation). If it is too long, the leg drags through the water, adds drag and reduces top speed.",
        ],
      },
      {
        heading: "How to measure",
        list: [
          "Put the boat on level ground or level on its trailer.",
          "Find the centre line of the transom.",
          "Measure straight down from the top of the transom to the bottom of the hull at the centre line. Hold the tape vertical, not along a sloping transom.",
          "If your boat has a notched or cut-down section for the engine, measure from the bottom of the notch.",
        ],
      },
      {
        heading: "Match the measurement to a shaft",
        list: [
          '15" short shaft: transoms about 14 to 17 inches (36 to 43 cm). Common on dinghies, inflatables and small tinnies.',
          '20" long shaft: about 19 to 22 inches (48 to 56 cm). The most common size for trailer boats.',
          '25" X-long shaft: about 24 to 27 inches (61 to 69 cm). Larger offshore boats and many pontoons.',
          '30" XX-long shaft: about 29 to 32 inches (74 to 81 cm). Large offshore hulls and some twin rigs.',
          '35" shaft: very high transoms on large vessels.',
        ],
      },
      {
        heading: "Sailboats and auxiliaries",
        paragraphs: [
          "Sailboats pitch and heel, so an auxiliary outboard on a bracket often needs a longer shaft than the transom measurement suggests. Many owners choose a long or extra-long shaft to keep the propeller in the water in a chop.",
        ],
      },
      {
        heading: "Fine-tuning height",
        paragraphs: [
          "Once fitted, the anti-ventilation plate should usually sit level with, or slightly above, the bottom of the hull. Small changes in mounting height can improve speed and handling. We can advise on this when we fit or quote your engine.",
        ],
      },
    ],
    related: [{ label: "Choosing horsepower", href: "/guides/choosing-horsepower" }],
  },
  {
    slug: "2-stroke-vs-4-stroke",
    title: "2-stroke vs 4-stroke outboards: which should you buy?",
    description: "Weight, fuel economy, noise, emissions and servicing compared, so you can choose with confidence.",
    published: "2026-11-01",
    readingMinutes: 5,
    sections: [
      {
        paragraphs: [
          "Most new outboards sold today are four-strokes, but two-strokes remain popular for light weight, simplicity and in the classic and used market. Here is how they compare in practice.",
        ],
      },
      {
        heading: "How they differ",
        paragraphs: [
          "A two-stroke engine fires once every crankshaft revolution and lubricates itself with oil mixed into the fuel, either premixed or injected. A four-stroke fires every second revolution and has a separate oil sump, like a car engine.",
        ],
      },
      {
        heading: "Four-stroke strengths",
        list: [
          "Better fuel economy, especially at cruising speed.",
          "Quieter and smoother, with less smoke and smell.",
          "Cleaner emissions. Many waterways and countries restrict sales of older carburetted two-strokes.",
          "No need to mix oil into fuel.",
        ],
      },
      {
        heading: "Two-stroke strengths",
        list: [
          "Lighter for the same horsepower, which matters on small boats and tenders.",
          "Fewer moving parts and simple maintenance on carburetted models.",
          "Strong low-down punch.",
          "Often cheaper to buy used, and the basis of most classic engines.",
        ],
      },
      {
        heading: "Things to check before buying a two-stroke",
        paragraphs: [
          "Check the rules where you will use the boat. Some lakes, reservoirs and regions restrict or ban older two-stroke designs. Modern direct-injection two-strokes are much cleaner and are treated differently in many places. We will tell you what we know when you enquire, but local rules are your responsibility to confirm.",
        ],
      },
      {
        heading: "Our honest view",
        paragraphs: [
          "For most boaters who run their engine regularly, a four-stroke is the better all-round choice. For a light tender, a classic boat restoration or a budget used engine, a good two-stroke still makes sense.",
        ],
      },
    ],
    related: [{ label: "Choosing horsepower", href: "/guides/choosing-horsepower" }],
  },
  {
    slug: "break-in-procedure",
    title: "Outboard break-in procedure: the first 10 hours",
    description: "How to run in a new or rebuilt outboard so it lasts. General guidance; your owner's manual always comes first.",
    published: "2026-11-01",
    readingMinutes: 4,
    sections: [
      {
        paragraphs: [
          "A new or freshly rebuilt engine needs a gentle running-in period so that piston rings, bearings and gears bed in properly. Every manufacturer publishes its own procedure in the owner's manual. Follow that first. The steps below are typical and are given as general guidance only.",
        ],
      },
      {
        heading: "Before the first start",
        list: [
          "Check the engine is mounted at the correct height and the clamp screws or bolts are tight.",
          "Fill with fresh fuel. On premix two-strokes use the break-in oil ratio stated in the manual, which is often richer than normal.",
          "Check engine oil (four-strokes) and gear oil levels.",
          "Make sure the cooling water intake is submerged before starting.",
        ],
      },
      {
        heading: "A typical running-in pattern",
        list: [
          "First 10 to 15 minutes: idle and low speed only, checking for a steady tell-tale water stream.",
          "Up to the first hour: vary the throttle and stay below about half throttle. Avoid long periods at one speed.",
          "Hours 1 to 2: you can plane the boat at around three-quarter throttle, with short bursts at full throttle.",
          "Hours 2 to 10: vary speed often. Avoid long periods at full throttle.",
        ],
      },
      {
        heading: "After running in",
        paragraphs: [
          "Most manufacturers require a first service after the break-in period, often around 10 to 20 hours. It usually includes an engine oil and filter change on four-strokes and a gear oil change. Doing this on time protects the engine and is often a warranty condition.",
        ],
      },
    ],
    related: [{ label: "Winterising and servicing", href: "/guides/winterising-and-servicing" }],
  },
  {
    slug: "winterising-and-servicing",
    title: "Winterising and servicing your outboard",
    description: "Annual servicing and lay-up steps that prevent most outboard failures, from fuel care to gear oil.",
    published: "2026-11-01",
    readingMinutes: 6,
    sections: [
      {
        paragraphs: [
          "Most outboard breakdowns trace back to fuel problems, corrosion or skipped servicing. A yearly service and a proper lay-up before a long period out of use prevent most of them. Always follow the service intervals and specifications in your engine's manual.",
        ],
      },
      {
        heading: "After every trip",
        list: [
          "Flush the cooling system with fresh water using flushing muffs or the flushing port, especially after salt water.",
          "Rinse the outside of the engine and check for fishing line around the propeller shaft.",
          "Tilt the engine up to drain the leg if storing in freezing conditions.",
        ],
      },
      {
        heading: "Annual service checklist",
        list: [
          "Engine oil and oil filter (four-strokes).",
          "Gear oil. Milky or water-contaminated oil means a seal needs attention.",
          "Water pump impeller, commonly every one to three years or as the manual states.",
          "Spark plugs, fuel filters and the fuel line.",
          "Sacrificial anodes. Replace them when about half worn.",
          "Grease points on the swivel bracket, tilt tube and steering.",
          "Propeller condition and the propeller shaft splines.",
        ],
      },
      {
        heading: "Laying up for winter or long storage",
        list: [
          "Add fuel stabiliser to the tank and run the engine so treated fuel reaches the fuel system. Or follow the manual's advice on draining carburettors.",
          "Change the engine oil before storage so acidic combustion by-products do not sit in the engine.",
          "Fog the engine if the manual recommends it.",
          "Change the gear oil and check it for water.",
          "Disconnect and charge the battery, and store it somewhere it will not freeze.",
          "Store the engine upright or as the manual describes, with a breathable cover.",
        ],
      },
      {
        heading: "Need a service?",
        paragraphs: [
          "Ask in an enquiry with your engine's make, model and serial number and we will tell you what we can offer.",
        ],
      },
    ],
    related: [{ label: "Break-in procedure", href: "/guides/break-in-procedure" }],
  },
];

export function getGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug);
}
