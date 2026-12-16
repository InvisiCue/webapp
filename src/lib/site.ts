export const site = {
  name: "InvisiCue",
  url: "https://invisicue.com",
  tagline: "Speaker notes your audience can't see",
  title: "InvisiCue | Private Speaker Notes & AI Answers While You Screen Share",
  description:
    "InvisiCue is a private presenter overlay. Share your screen in Zoom, Teams or Google Meet and only you see your speaker notes, talking points and instant answers from your own docs.",
  shortDescription:
    "Private speaker notes and AI answers from your own docs, visible only to you while you share your screen.",
  launchDate: "2026-12-22",
  productHuntUrl: "https://www.producthunt.com/posts/invisicue",
  xHandle: "getinvisicue",
  xUrl: "https://x.com/getinvisicue",
  linkedinUrl: "https://www.linkedin.com/company/invisicue",
  crunchbaseUrl: "https://www.crunchbase.com/organization/invisicue",
  emails: {
    hello: "hello@invisicue.com",
    privacy: "privacy@invisicue.com",
    legal: "legal@invisicue.com",
    security: "security@invisicue.com",
  },
  founder: { name: "Raghav Dhingra", role: "Founder" },
  legalUpdated: "December 13, 2026",
} as const;

/** InvisiCue Early Access Google Form (owned by raghav.dhingra15@gmail.com). */
export const EARLY_ACCESS_FORM =
  "https://docs.google.com/forms/d/e/1FAIpQLSd_WG1wlNzw5zkybcaJoFalhI3qAa_vdoxkDDZFUXF20U5LCw/viewform";
const EMAIL_ENTRY = "entry.1026727836"; // "Work email" question

export function earlyAccessUrl(email?: string) {
  if (!email) return EARLY_ACCESS_FORM;
  return `${EARLY_ACCESS_FORM}?usp=pp_url&${EMAIL_ENTRY}=${encodeURIComponent(email)}`;
}

export const nav = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { href: "/download", label: "Download" },
];

export const footerNav = {
  Product: [
    { href: "/#features", label: "Features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/download", label: "Download" },
    { href: "/security", label: "Security & privacy" },
    { href: "/#faq", label: "FAQ" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact" },
  ],
  Legal: [
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/acceptable-use", label: "Acceptable Use Policy" },
    { href: "/cookie-policy", label: "Cookie Policy" },
  ],
};

export const faqs = [
  {
    q: "Can my audience see InvisiCue when I share my whole screen?",
    a: "No. InvisiCue marks its overlay window as excluded from screen capture using built-in operating-system protection (window display affinity on Windows, window sharing settings on macOS), so supported meeting apps leave it out of what they share. Before a call, the built-in share check shows you exactly what your audience will see.",
  },
  {
    q: "Which meeting apps does it work with?",
    a: "Zoom, Microsoft Teams, Google Meet, Webex and Slack huddles. Because InvisiCue works at the operating-system level, it works with any app that shares your screen through the standard system APIs.",
  },
  {
    q: "Where do the AI answers come from?",
    a: "From the documents you add: pricing sheets, product specs, security questionnaires, FAQs and playbooks. Every answer shows its source so you can check it before you say it.",
  },
  {
    q: "Does InvisiCue record my calls?",
    a: "Audio is not stored by default. To suggest answers, InvisiCue transcribes the call in real time and keeps only the transcript and summary you choose to save. You can turn transcription off entirely and use InvisiCue as a private notes overlay.",
  },
  {
    q: "Is it a stealth or cheating tool?",
    a: "No. InvisiCue is built for presenters who want to be prepared, like a teleprompter. It has no stealth mode, includes an optional disclosure setting, and our terms prohibit using it in job interviews, exams or any setting where outside help is not allowed.",
  },
  {
    q: "Do I need to tell people I'm using it?",
    a: "Private speaker notes are like printed notes on your desk. If you use live transcription, recording and consent laws in your location may require you to tell participants. InvisiCue includes a one-click disclosure message for that.",
  },
  {
    q: "Which computers are supported?",
    a: "InvisiCue is planned for macOS 13 or later (Apple silicon and Intel) and Windows 10 (version 2004) or later and Windows 11. Join the waitlist to get early access.",
  },
  {
    q: "How much does it cost?",
    a: "The Free plan includes the private overlay, speaker notes and 10 AI answers a month. Pro is $19 a month ($15 a month billed yearly) and adds live listening, 1,000 AI answers, answers from your docs, summaries and follow-up emails. Teams and enterprises can contact us for custom pricing.",
  },
];
