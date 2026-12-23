import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Pricing } from "@/components/Pricing";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "InvisiCue pricing: a free 30-minute session with every feature, then Pro at $19/month or $15/month billed yearly. Custom Team & Enterprise plans.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Try it on one real call, free."
        intro="Save a card, get 30 minutes with every feature, and pay only if you choose Pro. Prices in US dollars. Taxes may apply. Cancel anytime from your account."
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
