export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "tip"; text: string };

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  readingMinutes: number;
  author: string;
  tags: string[];
  body: Block[];
};

export const posts: Post[] = [
  {
    slug: "hide-speaker-notes-when-sharing-screen",
    title: "How to keep your speaker notes private when you share your whole screen",
    description:
      "A practical guide to hiding speaker notes in Zoom, Microsoft Teams and Google Meet, with options for one monitor, two monitors and full-screen sharing.",
    date: "2026-12-13",
    readingMinutes: 6,
    author: "Raghav Dhingra",
    tags: ["Guides", "Presenting"],
    body: [
      {
        type: "p",
        text: "If you have ever opened Presenter View during a video call and watched your audience read your notes along with you, you know the problem. Screen sharing shows everything on the screen you pick. Here are the options that actually work, from free to fully private.",
      },
      { type: "h2", text: "Option 1: Share a single window, not your screen" },
      {
        type: "p",
        text: "Every major meeting app lets you share one application window instead of the whole display. In Zoom, choose Share Screen and pick the slideshow window rather than Desktop. In Microsoft Teams, choose Share, then Window. In Google Meet, choose Present now, then A window or A tab. Your notes in another window stay private.",
      },
      {
        type: "ul",
        items: [
          "Works with PowerPoint, Keynote and Google Slides Presenter View",
          "Downside: if you switch apps to show a demo or a spreadsheet, you have to stop and re-share",
          "Downside: some slideshow modes open a new window, which can break the share",
        ],
      },
      { type: "h2", text: "Option 2: Use two monitors" },
      {
        type: "p",
        text: "Put the slideshow on one display and Presenter View on the other, then share only the slideshow display. This is how many conference speakers work. It is reliable, but you need a second screen with you, and your eyes drift away from the camera every time you read a note.",
      },
      { type: "h2", text: "Option 3: Zoom's built-in PowerPoint mode" },
      {
        type: "p",
        text: "Zoom can share a PowerPoint file as a virtual background, which keeps notes off screen. It works for simple decks, but it doesn't support every animation, and it only works for PowerPoint or Keynote files inside Zoom.",
      },
      { type: "h2", text: "Option 4: A private overlay excluded from capture" },
      {
        type: "p",
        text: "Windows and macOS let an app mark a window as excluded from screen capture. Meeting apps that use the standard capture APIs then leave that window out of the share, even if you share the entire screen. A presenter overlay such as InvisiCue uses this to show your notes on top of whatever you are presenting, while the audience sees only your slides or app.",
      },
      {
        type: "ul",
        items: [
          "Share your full screen and switch freely between slides, demos and docs",
          "Notes sit near your camera, so you keep eye contact",
          "Always run a share check before an important call to confirm what others see",
        ],
      },
      {
        type: "tip",
        text: "Whatever method you use, do a 30-second test call with a colleague or a second device before a big presentation. It's the only way to be certain what your audience sees.",
      },
      { type: "h2", text: "Which option should you choose?" },
      {
        type: "p",
        text: "For an occasional slide-only talk, sharing a single window is enough. If you present daily, switch between apps, or want answers to questions as well as notes, a private overlay saves the most friction.",
      },
    ],
  },
  {
    slug: "answer-tough-questions-on-sales-calls",
    title: "How to answer tough questions on sales calls without losing the room",
    description:
      "A simple framework for handling pricing, security and technical questions you didn't prepare for during a screen-shared demo.",
    date: "2026-12-12",
    readingMinutes: 5,
    author: "Raghav Dhingra",
    tags: ["Sales", "Presenting"],
    body: [
      {
        type: "p",
        text: "The questions that derail demos are rarely hard. They are specific: the price for 200 seats, whether SSO is in the Pro plan, the API rate limit, the data residency region. You know the answer is written down somewhere. The problem is finding it while everyone watches your screen.",
      },
      { type: "h2", text: "1. Acknowledge, then restate" },
      {
        type: "p",
        text: "Repeat the question in your own words: \"So you'd like to know whether SAML SSO is included at your seat count.\" It confirms you heard it correctly and buys you a few seconds to think.",
      },
      { type: "h2", text: "2. Answer only what you can verify" },
      {
        type: "p",
        text: "A confident wrong answer about pricing or security costs more than a short pause. If you can see the source, answer and name it: \"Yes, it's in our Enterprise plan. That's in our security FAQ, I'll send it after the call.\"",
      },
      { type: "h2", text: "3. Park what you can't answer, with a time" },
      {
        type: "p",
        text: "\"I want to give you the exact number. I'll confirm it with our solutions team and email you by tomorrow at noon.\" Then write it down where you'll see it at the end of the call.",
      },
      { type: "h2", text: "4. Prepare the top 20 questions" },
      {
        type: "p",
        text: "Most teams get the same 20 questions again and again. Keep a one-page answer sheet: pricing tiers and discounts, security and compliance, integrations, limits, implementation time and contract terms.",
      },
      {
        type: "ol",
        items: [
          "Collect questions from your last 10 calls",
          "Write one-sentence answers with a link to the source",
          "Review the sheet five minutes before each call",
        ],
      },
      { type: "h2", text: "Where InvisiCue fits" },
      {
        type: "p",
        text: "InvisiCue turns that answer sheet, plus your pricing and security docs, into live answers on a private overlay. When the question comes up, the answer and its source appear where you're already looking, and stay off the shared screen.",
      },
    ],
  },
  {
    slug: "why-invisicue-has-no-stealth-mode",
    title: "Why InvisiCue has no stealth mode",
    description:
      "Our position on AI meeting assistants, interviews and exams, and why we think presenter tools should be private but honest.",
    date: "2026-12-11",
    readingMinutes: 4,
    author: "Raghav Dhingra",
    tags: ["Company", "Responsible AI"],
    body: [
      {
        type: "p",
        text: "A new category of AI apps promises to be \"undetectable\" in meetings. Several are marketed for job interviews and exams. We decided early that InvisiCue would not be one of them.",
      },
      { type: "h2", text: "Private is not the same as deceptive" },
      {
        type: "p",
        text: "A teleprompter is private. Your audience can't see it, but no one is misled about what it is: the speaker is reading prepared material. Speaker notes, cue cards and confidence monitors have always worked this way. InvisiCue is the same idea for screen-shared calls, with answers drawn from documents your company has already written.",
      },
      {
        type: "p",
        text: "Using an AI to answer interview questions or exam problems is different. The whole point of those settings is to measure what you know. Hidden help misrepresents your abilities to the people making a decision about you.",
      },
      { type: "h2", text: "What we do about it" },
      {
        type: "ul",
        items: [
          "No stealth mode and no features designed to evade detection or monitoring software",
          "A one-click disclosure message for live transcription, which team admins can require",
          "Our Terms and Acceptable Use Policy prohibit use in interviews, hiring assessments and exams",
          "We don't market to job seekers or students for these uses, and we don't buy ads on those keywords",
        ],
      },
      { type: "h2", text: "Who we build for" },
      {
        type: "p",
        text: "Sales teams, engineers, founders and anyone who presents for work and wants to get the facts right. If that's you, we'd love your feedback. Join the waitlist, and tell us the question you always dread on a call.",
      },
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
