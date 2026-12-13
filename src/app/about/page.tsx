import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Why InvisiCue exists: a private presenter overlay built by Raghav Dhingra for people who present on calls every day.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="We help people present with confidence." />
      <article className="prose-legal mx-auto max-w-3xl px-5 py-14">
        <p>
          InvisiCue started with a familiar moment. Halfway through a screen-shared demo, a customer asked a pricing
          question that wasn&apos;t in the deck. The answer existed, in a spreadsheet three windows away, but opening it
          meant showing everyone a messy desktop and losing the room.
        </p>
        <p>
          Presenters on stage have teleprompters and confidence monitors. People presenting over Zoom, Teams and Google
          Meet have a single screen that everyone can see. InvisiCue gives them a private layer on top of it: speaker
          notes, talking points and answers from their own documents that stay off the shared screen.
        </p>
        <h2>What we believe</h2>
        <ul>
          <li><strong>Preparation, not deception.</strong> InvisiCue helps you say accurate things you already know or your company has documented. It has no stealth mode, and we prohibit its use in interviews and exams.</li>
          <li><strong>Your data is yours.</strong> Audio isn&apos;t stored by default and your documents are never used to train AI models.</li>
          <li><strong>Sources over guesses.</strong> Every answer shows where it came from, so you stay in control of what you say.</li>
        </ul>
        <h2>Who we are</h2>
        <p>
          InvisiCue is an independent, bootstrapped company founded by {site.founder.name}. We&apos;re launching on
          Product Hunt on December 22, 2026.
        </p>
        <h2>Get in touch</h2>
        <p>
          Press, partnerships or feedback: <a href={`mailto:${site.emails.hello}`}>{site.emails.hello}</a>. You can also
          follow along on <a href={site.xUrl}>X</a> and <a href={site.linkedinUrl}>LinkedIn</a>.
        </p>
      </article>
    </>
  );
}
