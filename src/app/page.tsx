import Image from "next/image";
import Link from "next/link";
import { WaitlistForm } from "@/components/WaitlistForm";
import { OverlayDemo } from "@/components/OverlayDemo";
import { Pricing, plans } from "@/components/Pricing";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqs, site } from "@/lib/site";

const features = [
  {
    title: "Hidden from screen share",
    body: "Share a window or your entire screen. The overlay is excluded from capture, so your audience never sees your notes.",
  },
  {
    title: "Answers from your own docs",
    body: "Add pricing sheets, specs, security FAQs and playbooks. When a question comes up, InvisiCue shows the answer and its source.",
  },
  {
    title: "Notes that follow your slides",
    body: "Speaker notes and talking points move with your deck in PowerPoint, Keynote and Google Slides.",
  },
  {
    title: "Missed-point nudges",
    body: "Plan the points you must cover. If the call moves on without one, you get a quiet reminder.",
  },
  {
    title: "Summary and follow-up",
    body: "After the call: a summary, action items with owners, and a follow-up email draft ready to edit and send.",
  },
  {
    title: "Share check",
    body: "One click shows exactly what your audience will see before you go live, so you present with confidence.",
  },
];

const steps = [
  { n: "1", title: "Add your notes and docs", body: "Import speaker notes from your deck and upload the documents you get asked about most." },
  { n: "2", title: "Share your screen as usual", body: "Start your Zoom, Teams or Meet call. The InvisiCue panel appears on your screen only." },
  { n: "3", title: "Get cues and answers live", body: "See your next point, get answers to tough questions, and leave with a summary and follow-up." },
];

const useCases = [
  { who: "Account executives", what: "Handle pricing, discount and competitor questions without breaking the flow of a demo." },
  { who: "Sales engineers", what: "Pull exact specs, limits and integration details from docs while you drive the product." },
  { who: "Founders", what: "Pitch investors and customers with your metrics and talking points always in view." },
  { who: "Product & engineering leads", what: "Run reviews, roadmaps and incident readouts with the numbers at hand." },
  { who: "Customer success", what: "Answer renewal and security questions on QBRs with the right source every time." },
  { who: "Trainers & speakers", what: "Deliver webinars and workshops with a teleprompter that stays off the shared screen." },
];

const comparison = [
  ["Private notes hidden from screen share", true, false, false],
  ["Live answers during the call", true, false, true],
  ["Answers grounded in your own docs, with sources", true, false, false],
  ["Call summary and follow-up draft", true, true, false],
  ["Designed for open use, no stealth mode", true, true, false],
] as const;

export default function Home() {
  const appLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    url: site.url,
    description: site.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "macOS 13+, Windows 10, Windows 11",
    image: `${site.url}/images/overlay-what-you-see.webp`,
    publisher: { "@id": `${site.url}/#organization` },
    offers: plans.filter((p) => p.price.startsWith("$")).map((p) => ({
      "@type": "Offer",
      name: p.name,
      price: p.price.replace("$", ""),
      priceCurrency: "USD",
      availability: "https://schema.org/PreOrder",
    })),
    featureList: features.map((f) => f.title),
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <JsonLd data={[appLd, faqLd]} />

      {/* Hero */}
      <section id="waitlist" className="relative overflow-hidden bg-mist">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full bg-cue/20 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-16 md:pb-24 md:pt-24">
          <a
            href={site.productHuntUrl}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-base font-semibold text-ink shadow-sm ring-1 ring-black/10 transition hover:shadow-md hover:ring-[#FF6154]/40 md:text-lg"
          >
            <span className="rounded-full bg-[#FF6154] px-3 py-1 text-sm font-bold text-white md:text-base">Dec 22</span>
            Launching on Product Hunt
            <span className="text-[#FF6154] transition group-hover:translate-x-0.5" aria-hidden>
              →
            </span>
          </a>
          <h1 className="mt-6 max-w-3xl text-5xl font-bold tracking-tight text-balance md:text-7xl">
            Speaker notes your <span className="text-cue">audience can&apos;t see.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate md:text-xl">
            InvisiCue is a private overlay for presenters. Share your screen in Zoom, Teams or Google Meet, and only you see
            your speaker notes, talking points and instant answers from your own docs.
          </p>
          <div className="mt-8">
            <WaitlistForm source="hero" />
          </div>
          <p className="mt-4 text-sm text-grey">For macOS and Windows · Works with Zoom, Microsoft Teams, Google Meet, Webex and Slack</p>

          <div className="mt-14">
            <OverlayDemo />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-4xl px-5 py-20 text-center md:py-28">
        <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
          The hardest part of a call is the question you didn&apos;t prepare for.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate">
          You&apos;re sharing your screen, the deck is going well, and then: &ldquo;What&apos;s the price for 200 seats?&rdquo;
          &ldquo;Do you support SAML?&rdquo; &ldquo;What&apos;s the API rate limit?&rdquo; Alt-tabbing to a spreadsheet in
          front of everyone breaks the moment. Printed notes don&apos;t help when you&apos;re looking at the camera.
          InvisiCue puts the answer right where you&apos;re already looking, and keeps it off the shared screen.
        </p>
      </section>

      {/* Features */}
      <section id="features" className="bg-ink py-20 text-white md:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-sm font-semibold uppercase tracking-wider text-cue-light">Features</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
            Everything you need on a call, visible only to you.
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-3">
            {features.map((f) => (
              <article key={f.title} className="bg-ink p-7">
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 leading-7 text-white/65">{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase images */}
      <section className="mx-auto max-w-6xl space-y-20 px-5 py-20 md:py-28">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cue">Live answers</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Tough question? The answer is already on your screen.</h2>
            <p className="mt-4 leading-7 text-slate">
              InvisiCue listens for questions and searches the documents you added. You see a short answer with the exact
              source, like &ldquo;Pricing sheet v3, page 2&rdquo;, so you can answer accurately and move on.
            </p>
          </div>
          <Image
            src="/images/answers-from-your-docs.webp"
            alt="InvisiCue showing a suggested answer about SSO pricing, sourced from a pricing sheet and security FAQ, visible only to the presenter"
            width={2540}
            height={1520}
            sizes="(min-width: 768px) 640px, 100vw"
            className="rounded-2xl shadow-2xl shadow-cue/15 ring-1 ring-black/5"
          />
        </div>
        <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
          <Image
            src="/images/summary-and-follow-up.webp"
            alt="InvisiCue talking-point checklist with a missed-point nudge, and an after-call summary with action items and a follow-up email draft"
            width={2540}
            height={1520}
            sizes="(min-width: 768px) 640px, 100vw"
            className="rounded-2xl shadow-2xl shadow-cue/15 ring-1 ring-black/5 md:order-first"
          />
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cue">After the call</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Never miss a point. Follow up in one click.</h2>
            <p className="mt-4 leading-7 text-slate">
              Plan the points you need to cover and InvisiCue nudges you if one gets skipped. When the call ends you get a
              summary, action items with owners and a follow-up email draft.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-mist py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">How InvisiCue works</h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="rounded-3xl bg-white p-7 ring-1 ring-black/5">
                <span className="flex size-10 items-center justify-center rounded-full bg-cue text-lg font-bold text-white">{s.n}</span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-7 text-slate">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-6 text-slate">
            Under the hood, InvisiCue asks the operating system to exclude its window from screen capture
            (SetWindowDisplayAffinity on Windows, window sharing settings on macOS). Meeting apps that use the standard
            capture APIs leave it out of what they share.
          </p>
        </div>
      </section>

      {/* Use cases */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <p className="text-sm font-semibold uppercase tracking-wider text-cue">Who it&apos;s for</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">Built for people who present for a living.</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {useCases.map((u) => (
            <article key={u.who} className="rounded-3xl p-7 ring-1 ring-black/10">
              <h3 className="font-semibold">{u.who}</h3>
              <p className="mt-2 leading-7 text-slate">{u.what}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-mist py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-5">
          <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">Help during the call, not just after it.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-7 text-slate">
            AI notetakers summarize meetings after they end. Interview &ldquo;copilots&rdquo; hide from the people you&apos;re
            talking to. InvisiCue helps you present well, in the open.
          </p>
          <div className="mt-10 overflow-x-auto rounded-3xl bg-white ring-1 ring-black/10">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">InvisiCue compared with AI notetakers and interview copilots</caption>
              <thead>
                <tr className="border-b border-black/10">
                  <th scope="col" className="p-4 font-semibold">Capability</th>
                  <th scope="col" className="p-4 font-semibold text-cue">InvisiCue</th>
                  <th scope="col" className="p-4 font-semibold">AI notetakers</th>
                  <th scope="col" className="p-4 font-semibold">Interview copilots</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map(([label, a, b, c]) => (
                  <tr key={label} className="border-b border-black/5 last:border-0">
                    <th scope="row" className="p-4 font-normal text-slate">{label}</th>
                    {[a, b, c].map((v, i) => (
                      <td key={i} className={`p-4 ${v ? "text-success" : "text-grey"}`}>{v ? "✓ Yes" : "– No"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <div className="grid gap-10 rounded-[2rem] bg-ink p-8 text-white md:grid-cols-2 md:p-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cue-light">Privacy & responsible use</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Private for you. Honest with everyone else.</h2>
            <p className="mt-4 leading-7 text-white/65">
              InvisiCue is a teleprompter, not a disguise. We built it for presenters who want to be prepared, and we
              draw a clear line on misuse.
            </p>
            <Link href="/security" className="mt-6 inline-block font-semibold text-cue-light hover:text-white">
              Read about security & privacy →
            </Link>
          </div>
          <ul className="space-y-4 text-white/80">
            {[
              "Audio is not stored by default. You choose which transcripts and summaries to keep.",
              "Your documents are used only to answer your questions. They are never used to train AI models.",
              "Optional one-click disclosure tells participants you're using an AI assistant.",
              "No stealth mode. Use in job interviews, exams and assessments is prohibited in our terms.",
              "Delete your data anytime from settings, or email privacy@invisicue.com.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-1 text-cue-light" aria-hidden>✓</span>
                <span className="leading-7">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-mist py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">Simple pricing</h2>
          <p className="mx-auto mt-4 max-w-xl text-center leading-7 text-slate">
            Start free with private speaker notes. Upgrade when you want live answers from your docs.
          </p>
          <div className="mt-12">
            <Pricing />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 py-20 md:py-28">
        <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">Frequently asked questions</h2>
        <div className="mt-10">
          <Faq />
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto flex max-w-6xl flex-col items-center rounded-[2rem] bg-cue px-6 py-16 text-center text-white">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance md:text-5xl">
            Walk into every call ready for every question.
          </h2>
          <p className="mt-4 max-w-xl text-lg text-white/80">Join the waitlist for early access when InvisiCue launches.</p>
          <div className="mt-8 flex w-full justify-center">
            <WaitlistForm dark source="footer-cta" />
          </div>
        </div>
      </section>
    </>
  );
}
