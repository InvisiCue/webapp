/** Text in p, ul, ol and table cells may contain links as [words](https://… or /path). */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO. A future date keeps the post hidden until that day (India time).
  updated?: string; // ISO, when the content last changed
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
    date: "2026-12-21",
    updated: "2026-12-23",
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
        text: "Windows and macOS let an app ask for its window to be left out of screen captures. On Windows, meeting apps respect that even when you share the entire screen. On macOS 15 and later it depends on the meeting app: Apple changed how newer captures work, and [some can still include the window](https://developer.apple.com/forums/thread/792152). A presenter overlay such as InvisiCue uses this protection to show your notes over your slides, so on a Mac, test it with your meeting app first.",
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
    date: "2026-12-17",
    updated: "2026-12-23",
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
    date: "2026-12-10",
    updated: "2026-12-23",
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
          "A one-click disclosure message you can paste into the meeting chat before you turn on live transcription",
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
  {
    slug: "invisicue-vs-cluely",
    title: "InvisiCue vs Cluely: which one fits sales calls and demos?",
    description:
      "An honest comparison of InvisiCue and Cluely for people who present and sell: privacy on screen share, price, answers from your own docs, and where each one is the better choice.",
    date: "2026-12-23",
    readingMinutes: 5,
    author: "Raghav Dhingra",
    tags: ["Comparisons", "Sales"],
    body: [
      {
        type: "p",
        text: "I make InvisiCue, so read this knowing that. Both apps put a panel on your screen during a call and help you answer questions. They are built for different people, and for some of you Cluely will be the better pick.",
      },
      { type: "h2", text: "The short answer" },
      {
        type: "ul",
        items: [
          "Choose InvisiCue if you present: demos, pitches, reviews. You want your own notes on screen, and answers that come from your own price list and specs.",
          "Choose Cluely if you want a general AI assistant for meetings, with unlimited AI responses and a longer track record.",
          "Choose neither for job interviews or exams. Our [acceptable use policy](/acceptable-use) bans both.",
        ],
      },
      { type: "h2", text: "Side by side" },
      {
        type: "table",
        head: ["", "InvisiCue", "Cluely"],
        rows: [
          ["Made for", "People presenting and selling", "General meeting help"],
          ["Free option", "One 30-minute session with every feature, card needed", "Starter plan with limited AI responses"],
          ["Main paid plan", "$19 a month, or $180 a year", "Pro, $24.99 a month"],
          ["Overlay kept out of screen share", "Included for everyone", "Pro + Undetectability, $79.99 a month"],
          ["AI answers on the paid plan", "1,000 a month", "Unlimited"],
          ["Your own files", "PDF, Word and text, with the source named", "File uploads, 3 on the free plan"],
          ["Speaker notes with previous and next keys", "Yes", "Not listed on its pricing page"],
        ],
      },
      {
        type: "p",
        text: "Cluely details come from [its pricing page](https://cluely.com/pricing), checked on December 22, 2026, when a holiday sale was running. Prices change, so look before you decide.",
      },
      { type: "h2", text: "The biggest difference is what hiding is for" },
      {
        type: "p",
        text: "Cluely sells staying hidden as an upgrade called Undetectability. We treat it like a presenter's notes on a lectern: a basic part of the product, included for everyone. The overlay also has an Invisible/Visible switch, so you can show it to the room whenever you like.",
      },
      {
        type: "p",
        text: "We don't promise that nobody can ever see it. On macOS 15 and later, some apps capture the screen in a way that can include protected windows. Do a test call first, and read [how to keep your notes private](/blog/hide-speaker-notes-when-sharing-screen) for options that work without any extra app.",
      },
      { type: "h2", text: "Answers you can check" },
      {
        type: "p",
        text: "When a buyer asks the price for 200 seats, a fluent guess is worse than silence. InvisiCue searches the documents you added and names the file the answer came from, so you can glance at it before you speak. If your files don't cover the question, [say you'll follow up](/blog/answer-tough-questions-on-sales-calls) instead of guessing.",
      },
      { type: "h2", text: "Where Cluely is ahead" },
      {
        type: "ul",
        items: [
          "It has been on the market longer. InvisiCue launches on December 28, 2026.",
          "Its Pro plan has no monthly cap on AI responses.",
          "Its free plan has no 30-minute limit, though AI responses are limited.",
        ],
      },
      { type: "h2", text: "How to decide in one call" },
      {
        type: "ol",
        items: [
          "Write down the five questions you were asked most last month.",
          "Add the documents that answer them.",
          "Use the app on one real call and count how many answers you could say out loud without checking elsewhere.",
        ],
      },
      { type: "p", text: "That count tells you more than any feature table, including this one. See [InvisiCue pricing](/pricing) for what the free session includes." },
    ],
  },
  {
    slug: "see-speaker-notes-one-screen",
    title: "How to see your speaker notes with only one screen",
    description:
      "Read your PowerPoint, Keynote or Google Slides notes on a single laptop screen while your audience sees only the slides. Steps for Zoom, Teams and Google Meet.",
    date: "2026-12-25",
    readingMinutes: 5,
    author: "Raghav Dhingra",
    tags: ["Guides", "Presenting"],
    body: [
      {
        type: "p",
        text: "Presenter View was designed for two screens: slides on the projector, notes on your laptop. On a video call from one laptop, it takes over the only screen you have. The fix is to put your slides in a window, share just that window, and keep your notes beside it.",
      },
      { type: "h2", text: "PowerPoint" },
      {
        type: "ol",
        items: [
          "Open the Slide Show tab and choose Set Up Slide Show.",
          "Under Show type, pick Browsed by an individual (window), then OK.",
          "Start the slide show. It now plays in a window you can resize.",
          "In your meeting app, share that window, not the whole screen.",
          "Put your notes in a second window next to it.",
        ],
      },
      {
        type: "p",
        text: "The catch: window mode [doesn't show your notes](https://www.macworld.com/article/3583940/how-to-cope-with-powerpoint-and-keynote-limitations-with-videoconferencing-software.html). Copy them into a separate document before the call, or print them.",
      },
      { type: "h2", text: "Keynote" },
      {
        type: "p",
        text: "Choose Play, then Play Slideshow in Window. Share that window in your meeting app. As with PowerPoint, keep your notes in a separate window.",
      },
      { type: "h2", text: "Google Slides in Google Meet" },
      {
        type: "p",
        text: "This is the easiest one, if your account has it. Present the Slides tab from inside Meet, start the slideshow there, and click the speaker notes button. The notes open in your Meet window. It needs Chrome or Edge on a computer and [an eligible Google Workspace plan](https://support.google.com/meet/answer/13882437).",
      },
      { type: "h2", text: "Which setup should you use?" },
      {
        type: "table",
        head: ["Your call", "Use this"],
        rows: [
          ["Slides only", "Slides in a window, notes beside it"],
          ["Google Slides on Google Meet", "Meet's own speaker notes button"],
          ["Slides plus a live demo", "A second screen, or a private overlay"],
          ["Very important, no room for surprises", "Printed notes"],
        ],
      },
      { type: "h2", text: "When you have to share the whole screen" },
      {
        type: "p",
        text: "Demos jump between a browser, slides and a document, so sharing one window doesn't work. That's the case we built InvisiCue for: your notes float over whatever you're showing and are kept out of the capture. On a Mac, check it with your meeting app first, because newer macOS versions treat hidden windows differently. Our guide to [keeping speaker notes private](/blog/hide-speaker-notes-when-sharing-screen) compares every option.",
      },
      {
        type: "tip",
        text: "Join the call from your phone two minutes early and look at what it shows. That's what your audience sees.",
      },
    ],
  },
];

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
