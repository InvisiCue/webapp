import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact InvisiCue for support, sales, team plans, press, privacy and security questions.",
  alternates: { canonical: "/contact" },
};

const contacts = [
  { label: "General, sales and team plans", email: site.emails.hello, note: "We reply within one business day." },
  { label: "Privacy and data requests", email: site.emails.privacy, note: "Access, correction and deletion requests." },
  { label: "Security reports", email: site.emails.security, note: "Responsible disclosure of vulnerabilities." },
  { label: "Legal", email: site.emails.legal, note: "Terms, contracts and legal notices." },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="Talk to a human" intro="Email the right inbox below and a real person will get back to you." />
      <section className="mx-auto grid max-w-4xl gap-5 px-5 py-14 sm:grid-cols-2">
        {contacts.map((c) => (
          <article key={c.email} className="rounded-3xl p-7 ring-1 ring-black/10">
            <h2 className="font-semibold">{c.label}</h2>
            <a href={`mailto:${c.email}`} className="mt-2 block text-lg font-semibold text-cue">{c.email}</a>
            <p className="mt-1 text-sm text-slate">{c.note}</p>
          </article>
        ))}
      </section>
    </>
  );
}
