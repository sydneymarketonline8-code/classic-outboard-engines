import { siteConfig } from "@/lib/site-config";

export type Policy = {
  slug: string;
  title: string;
  description: string;
  updated: string;
  sections: { heading: string; paragraphs?: string[]; list?: string[] }[];
};

const b = siteConfig.business;
const country = siteConfig.country;

/**
 * Plain-English policies. Items in [SQUARE BRACKETS] must be completed by the
 * owner, and the consumer-law section must be checked for the selling country
 * before launch. This is a starting draft, not legal advice.
 */
export const POLICIES: Policy[] = [
  {
    slug: "privacy",
    title: "Privacy policy",
    description: "What we collect when you send an enquiry, why, how long we keep it and your rights.",
    updated: "2026-11-16",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          `${b.legalName} (${b.registrationLabel} ${b.registrationNumber}), ${b.addressLine1}, ${b.city} ${b.postcode}, ${country}. Contact us about privacy at ${b.email}.`,
        ],
      },
      {
        heading: "What we collect when you enquire",
        list: [
          "Your name, email address and, if you give them, your phone number and postcode.",
          "Details about your boat and current engine, and your message.",
          "The engines you asked about and the web page you sent the enquiry from.",
          "A one-way scrambled (hashed) version of your IP address and your browser type, used only to stop spam and abuse.",
        ],
      },
      {
        heading: "Why we use it",
        list: [
          "To reply to your enquiry and prepare a quote. This is the main reason and the legal basis is taking steps at your request before a contract.",
          "To keep a record of quotes and sales, which we may be required to keep for tax and consumer-law purposes.",
          "To protect the website from spam and abuse.",
        ],
        paragraphs: ["We do not sell your details and we do not add you to marketing lists unless you ask us to."],
      },
      {
        heading: "Where it is stored",
        paragraphs: [
          "Enquiries are stored in a secure database hosted by Railway. The website is hosted by Vercel. Emails are sent through Resend, and photos are stored with Cloudinary. These providers process data on our behalf and may store it outside your country under appropriate safeguards. Spam checks use Cloudflare Turnstile.",
          "Our enquiry list feature stores the engines you add in your own browser (localStorage). It never leaves your device unless you send an enquiry.",
        ],
      },
      {
        heading: "Analytics and cookies",
        paragraphs: [
          "If enabled, we use Google Analytics to understand how the site is used and to count enquiries sent. [OWNER: describe your cookie consent approach for your country.] Cloudflare Turnstile may set a cookie needed for spam protection.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "[OWNER: confirm] We keep enquiries that do not lead to a sale for up to 2 years, and records of sales for as long as the law requires. Spam is deleted regularly.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          `You can ask for a copy of the information we hold about you, ask us to correct it, or ask us to delete it, subject to records we must keep by law. Email ${b.email}. If you are unhappy with how we handle your data you can complain to the privacy regulator in ${country}.`,
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of sale",
    description: "How enquiries, quotes and sales work, in plain English.",
    updated: "2026-11-16",
    sections: [
      {
        heading: "How buying works",
        list: [
          "This website is a catalogue. Nothing is sold online and no payment is taken on the website.",
          "When you send an enquiry we reply with a written quote by email. A contract only exists once you accept a written quote and we confirm the order.",
          "Prices on the website are a guide. The price that applies is the one in your written quote, which states how long it is valid.",
          "Stock status is updated by us, but stock can sell between your enquiry and our reply. We will always tell you the real position in your quote.",
        ],
      },
      {
        heading: "Payment",
        paragraphs: ["[OWNER: payment methods you accept, deposit rules and when the balance is due.]"],
      },
      {
        heading: "Used, reconditioned and classic engines",
        paragraphs: [
          "We describe used, reconditioned and classic engines honestly, including hours where known. Engine hours on older engines may not be verifiable and we will say so. Ask us anything before you buy, and inspect the engine in person if you can.",
        ],
      },
      {
        heading: "Your consumer rights",
        paragraphs: [
          `Nothing in these terms limits rights you have under consumer law in ${country}. [OWNER: insert a plain-English summary of the statutory rights for your country. Examples: in Australia, the consumer guarantees under the Australian Consumer Law; in the UK, the Consumer Rights Act 2015 and, for distance sales, the Consumer Contracts Regulations 2013 including the 14-day cancellation right; in the EU, the Consumer Rights Directive; in New Zealand, the Consumer Guarantees Act 1993.]`,
          "Because quotes are accepted by email or phone, a sale may count as a distance sale. Where the law gives you a cancellation period for distance sales, we will tell you how it applies in your quote.",
        ],
      },
      {
        heading: "Business details",
        paragraphs: [`${b.legalName}, ${b.registrationLabel} ${b.registrationNumber}, ${b.addressLine1}, ${b.city} ${b.postcode}. Phone ${b.phone}. Email ${b.email}.`],
      },
    ],
  },
  {
    slug: "warranty",
    title: "Warranty information",
    description: "Who honours the warranty on each engine and for how long.",
    updated: "2026-11-16",
    sections: [
      {
        heading: "Warranty is stated on every listing",
        paragraphs: [
          "Each engine page tells you exactly who honours the warranty (the manufacturer, the distributor or us) and how long it lasts. The same terms are repeated in your written quote.",
        ],
      },
      {
        heading: "New engines",
        paragraphs: [
          "Manufacturer warranties on new engines are honoured by the manufacturer or its distributor, usually through an authorised dealer network. We only describe ourselves as an authorised dealer for brands where that is true, and those brands are marked on the site.",
        ],
      },
      {
        heading: "Reconditioned and used engines",
        paragraphs: ["[OWNER: describe your workshop warranty for reconditioned and used engines, what it covers and what it excludes.]"],
      },
      {
        heading: "Classic and vintage engines",
        paragraphs: ["[OWNER: state whether classic engines carry any warranty or are sold as described.]"],
      },
      {
        heading: "Your rights under consumer law",
        paragraphs: [
          `Any warranty we or a manufacturer give is in addition to your rights under consumer law in ${country}, not instead of them.`,
        ],
      },
      {
        heading: "Making a claim",
        paragraphs: [`Contact us on ${b.phone} or ${b.email} with your engine's model and serial number and a description of the problem.`],
      },
    ],
  },
  {
    slug: "delivery",
    title: "Delivery and collection",
    description: "How engines are delivered or collected, and how costs are quoted.",
    updated: "2026-11-16",
    sections: [
      {
        heading: "Collection",
        paragraphs: [`You are welcome to collect from ${b.addressLine1}, ${b.city} during opening hours by arrangement.`],
      },
      {
        heading: "Delivery",
        paragraphs: [
          "Delivery is quoted to your postcode in your written quote before you commit. [OWNER: carriers you use, areas you deliver to, typical timeframes, and how larger engines are crated.]",
        ],
      },
      {
        heading: "On arrival",
        paragraphs: [
          "Please inspect the packaging and engine on delivery and note any damage on the delivery paperwork, then tell us within [X] days.",
        ],
      },
      {
        heading: "Fitting and rigging",
        paragraphs: ["[OWNER: whether you offer fitting, rigging and water testing, and where.]"],
      },
    ],
  },
];

export function getPolicy(slug: string) {
  return POLICIES.find((p) => p.slug === slug);
}
