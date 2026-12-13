import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Security & Privacy",
  description:
    "How InvisiCue protects your data: no audio stored by default, encryption in transit and at rest, no training on your documents, data deletion and responsible-use controls.",
  alternates: { canonical: "/security" },
};

const items = [
  { t: "No audio stored by default", d: "Live transcription runs while you're on a call. Raw audio is discarded after it's transcribed unless you explicitly turn on call saving." },
  { t: "Encryption", d: "Data is encrypted in transit with TLS 1.2+ and at rest with AES-256 on our cloud providers." },
  { t: "No training on your data", d: "Your documents, transcripts and summaries are never used to train AI models, ours or our providers'." },
  { t: "You control retention", d: "Choose how long transcripts and summaries are kept, or delete them at any time. Deleting your account removes your data within 30 days." },
  { t: "Least-privilege access", d: "Only a small number of staff can access production systems, with logging, and only to provide support you request." },
  { t: "Disclosure built in", d: "A one-click message lets you tell participants you're using an AI assistant. Team admins can make it the default." },
  { t: "Responsible use", d: "No stealth mode. Using InvisiCue in job interviews, exams or assessments is prohibited and grounds for account termination." },
  { t: "Vulnerability reports", d: `Found a security issue? Email ${site.emails.security}. We acknowledge reports within 3 business days.` },
];

export default function SecurityPage() {
  return (
    <>
      <PageHeader
        eyebrow="Trust"
        title="Security & privacy at InvisiCue"
        intro="InvisiCue sees what's on your calls and in your docs. Here's how we protect it."
      />
      <section className="mx-auto grid max-w-5xl gap-5 px-5 py-14 md:grid-cols-2">
        {items.map((i) => (
          <article key={i.t} className="rounded-3xl p-7 ring-1 ring-black/10">
            <h2 className="text-lg font-semibold">{i.t}</h2>
            <p className="mt-2 leading-7 text-slate">{i.d}</p>
          </article>
        ))}
      </section>
      <p className="mx-auto max-w-3xl px-5 pb-20 text-center text-slate">
        Full details are in our <Link href="/privacy-policy" className="text-cue underline">Privacy Policy</Link> and{" "}
        <Link href="/acceptable-use" className="text-cue underline">Acceptable Use Policy</Link>.
      </p>
    </>
  );
}
