// Everything site-wide in one place. If you change the admin email here,
// change it in supabase/schema.sql (the is_admin() function) too.

export const SITE = {
  name: "Pat Automates",
  url: "https://patautomates.com",
  domain: "patautomates.com",
  email: "pat@patautomates.com",
  adminEmail: "pat@patautomates.com",
  owner: "Patrick Holmes",
  description:
    "Prompts, tools and AI breakdowns from Pat, plus AI audits and AI automation systems for your business.",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/patautomates/" },
    { label: "TikTok", href: "https://www.tiktok.com/@patautomates" },
  ],
} as const;

export const CATEGORIES = ["Claude", "ChatGPT", "Gemini", "Grok", "AI Tools", "Local AI", "Other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const STORAGE_BUCKET = "breakdown-files";
export const MAX_FILES = 6;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

export const INQUIRY_KINDS = {
  consulting: {
    label: "AI consulting",
    short: "Consulting",
    blurb: "I start with an AI audit of how your business runs, then build AI automation systems that take the repetitive work off your plate.",
    points: [
      "AI audit: a clear plan for where AI saves you time",
      "AI automation systems, built and set up for you",
      "Prompt libraries for your team",
      "1:1 AI coaching",
    ],
    msg: "Tell me about your business and what you'd like to automate",
    biz: "Company (optional)",
  },
  // Promotion used to be its own type. It now sits here with partnerships and general questions.
  general: {
    label: "Promotion, partnerships and general inquiries",
    short: "Promotion & general",
    blurb: "Promote your AI tool, team up on something, or just ask a question. I only promote tools I'd actually use.",
    points: [
      "Sponsored breakdowns and short videos",
      "Honest tool tests and reviews",
      "Collabs, press and guest appearances",
      "Questions about a breakdown or prompt",
    ],
    msg: "What's it about?",
    biz: "Brand or company (optional)",
  },
} as const;
export type InquiryKind = keyof typeof INQUIRY_KINDS;
export const INQUIRY_ORDER: InquiryKind[] = ["consulting", "general"];

export function isInquiryKind(v: unknown): v is InquiryKind {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(INQUIRY_KINDS, v);
}

/** Reads an inquiry type from a link or the database. Old "promotion" links and inquiries count as general ones. */
export function toInquiryKind(v: unknown, fallback: InquiryKind): InquiryKind {
  if (isInquiryKind(v)) return v;
  return v === "promotion" ? "general" : fallback;
}
