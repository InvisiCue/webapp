import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Pricing } from "@/components/Pricing";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "InvisiCue pricing: Free private speaker notes with 10 AI answers a month, Pro at $19/month ($15/month billed yearly) for live listening and AI answers from your docs, and custom Team & Enterprise plans.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Start free. Upgrade for live answers."
        intro="Launch pricing in US dollars. Taxes may apply. Cancel anytime from your account."
      />
      <section className="mx-auto max-w-6xl px-5 py-14">
        <Pricing />
      </section>
      <section className="mx-auto max-w-3xl px-5 pb-20">
        <h2 className="mb-8 text-center text-3xl font-bold tracking-tight">Questions</h2>
        <Faq />
      </section>
    </>
  );
}
