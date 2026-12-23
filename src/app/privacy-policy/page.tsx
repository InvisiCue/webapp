import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How InvisiCue collects, uses, stores and protects personal data, and the rights you have over it.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicy() {
  const e = site.emails.privacy;
  return (
    <LegalPage title="Privacy Policy" intro="Plain-language explanation of what data InvisiCue handles and why.">
      <p>
        This Privacy Policy explains how InvisiCue (&ldquo;InvisiCue&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects,
        uses and shares information when you visit invisicue.com, join our waitlist, or use the InvisiCue desktop
        application and related services (the &ldquo;Services&rdquo;). If you have questions, email{" "}
        <a href={`mailto:${e}`}>{e}</a>.
      </p>

      <h2>1. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li><strong>Waitlist and account data:</strong> email address, name, company and password or sign-in provider details.</li>
        <li><strong>Content you add:</strong> speaker notes, talking points and documents you upload (for example pricing sheets, specs and FAQs).</li>
        <li><strong>Billing data:</strong> handled by our payment processor. We receive the last four digits of your card, billing country and plan, never your full card number. To limit free sessions to one per card, we keep a scrambled (hashed) card identifier from our payment processor. It can&apos;t be turned back into a card number, isn&apos;t linked to your name, and stays after you delete your account.</li>
        <li><strong>Communications:</strong> messages you send to support or feedback you share.</li>
      </ul>
      <h3>Information created when you use the Services</h3>
      <ul>
        <li><strong>Call audio (only if live answers are on):</strong> processed in real time to create a transcript. Raw audio is not stored by default.</li>
        <li><strong>Transcripts, summaries and suggested answers:</strong> saved on your computer. We keep a copy only if you turn on &ldquo;Show my notes on the web&rdquo; in the app. That copies your speaker notes, meeting summaries and follow-up drafts (never transcripts) to your dashboard until you turn it off or delete them.</li>
        <li><strong>Usage and device data:</strong> the length of each session and how many answers you used, how you found our website, app version, operating system, feature usage, crash reports and approximate location from IP address.</li>
      </ul>
      <h3>Information from cookies</h3>
      <p>
        Our website uses a small number of cookies and similar technologies. See our{" "}
        <Link href="/cookie-policy">Cookie Policy</Link>.
      </p>

      <h2>2. How we use information</h2>
      <ul>
        <li>To provide the Services, including showing notes, finding answers in your documents and creating summaries.</li>
        <li>To manage the waitlist and your account, process payments and send service messages.</li>
        <li>To secure the Services, prevent abuse and enforce our <Link href="/terms">Terms</Link> and <Link href="/acceptable-use">Acceptable Use Policy</Link>.</li>
        <li>To understand and improve the product using aggregated or de-identified usage data.</li>
        <li>To send product updates and marketing emails, which you can unsubscribe from at any time.</li>
      </ul>
      <p>
        <strong>We do not sell your personal information, and we do not use your documents, call audio, transcripts or
        summaries to train AI models.</strong>
      </p>

      <h2>3. Legal bases (EEA and UK users)</h2>
      <p>
        We process personal data to perform our contract with you, based on our legitimate interests in running and
        securing the Services, with your consent (for example for marketing emails and optional cookies), and to comply
        with legal obligations.
      </p>

      <h2>4. How we share information</h2>
      <ul>
        <li><strong>Service providers</strong> that process data on our behalf under contract: cloud hosting, speech-to-text and AI model providers (configured not to train on or retain your data beyond processing), email delivery, payments, analytics and customer support tools. Today these are Vercel (hosting), Supabase (accounts and database), Stripe (payments), AssemblyAI (speech-to-text), Google Gemini or Anthropic (AI answers) and Resend (sign-in emails).</li>
        <li><strong>Your team:</strong> on Team plans, admins can see shared knowledge bases, usage and settings for their workspace.</li>
        <li><strong>Legal and safety:</strong> when required by law or to protect the rights, safety and property of our users, the public or InvisiCue.</li>
        <li><strong>Business transfers:</strong> as part of a merger, acquisition or sale of assets, with notice to you.</li>
      </ul>

      <h2>5. International transfers</h2>
      <p>
        We and our providers may process data in countries other than yours, including India, the United States and the
        European Union. Where required, we use safeguards such as the European Commission&apos;s Standard Contractual
        Clauses and the UK International Data Transfer Addendum.
      </p>

      <h2>6. Retention</h2>
      <p>
        Account data is kept while your account is active. Saved transcripts and summaries are kept for the period you
        choose. When you delete content or your account, we delete it from active systems within 30 days and from
        backups within 90 days, unless we must keep it to meet legal obligations. Waitlist emails are kept until you
        unsubscribe or ask us to delete them.
      </p>

      <h2>7. Security</h2>
      <p>
        We use encryption in transit and at rest, access controls and logging. No system is perfectly secure; see our{" "}
        <Link href="/security">Security page</Link> for details and how to report a vulnerability.
      </p>

      <h2>8. Your rights</h2>
      <p>Depending on where you live, you may have the right to:</p>
      <ul>
        <li>access, correct, download or delete your personal data;</li>
        <li>object to or restrict certain processing, and withdraw consent at any time;</li>
        <li>opt out of the &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of personal information (California). We don&apos;t sell or share personal information for cross-context behavioral advertising;</li>
        <li>nominate another person to exercise your rights (India, under the Digital Personal Data Protection Act, 2023);</li>
        <li>complain to your data protection authority, such as the UK ICO or your EU supervisory authority.</li>
      </ul>
      <p>
        To exercise these rights, email <a href={`mailto:${e}`}>{e}</a>. We respond within 30 days and won&apos;t
        discriminate against you for exercising them.
      </p>

      <h2>9. Other people on your calls</h2>
      <p>
        If you use live answers, InvisiCue processes the voices of other participants on your calls. You are responsible
        for complying with recording and consent laws that apply to you, which may require telling participants. Our
        disclosure feature helps you do this. Participants can contact us at <a href={`mailto:${e}`}>{e}</a> to ask about
        data relating to them.
      </p>

      <h2>10. Children</h2>
      <p>The Services are for people 18 and older and are not directed to children. We don&apos;t knowingly collect children&apos;s data.</p>

      <h2>11. Changes</h2>
      <p>
        We&apos;ll post any changes here and update the date above. For material changes, we&apos;ll notify you by email or
        in the app before they take effect.
      </p>

      <h2>12. Contact</h2>
      <p>
        InvisiCue · Privacy: <a href={`mailto:${e}`}>{e}</a>
      </p>
    </LegalPage>
  );
}
