import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of InvisiCue's website, desktop app and services.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  const e = site.emails.legal;
  return (
    <LegalPage title="Terms of Service">
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) are an agreement between you and InvisiCue (&ldquo;InvisiCue&rdquo;,
        &ldquo;we&rdquo;, &ldquo;us&rdquo;) and govern your use of invisicue.com, the InvisiCue desktop application and
        related services (the &ldquo;Services&rdquo;). By using the Services you agree to these Terms. If you use the
        Services for an organization, you agree on its behalf and confirm you have authority to do so.
      </p>

      <h2>1. Eligibility and accounts</h2>
      <p>
        You must be at least 18 years old. Keep your login details secure and tell us promptly about any unauthorized
        use. You are responsible for activity on your account.
      </p>

      <h2>2. What InvisiCue does</h2>
      <p>
        InvisiCue displays private speaker notes, talking points and AI-generated suggestions to you while you present,
        and can create transcripts and summaries of your calls. AI suggestions can be wrong or incomplete. You are
        responsible for checking suggestions, including against the sources shown, before relying on them.
      </p>

      <h2>3. Acceptable use</h2>
      <p>
        You must follow our <Link href="/acceptable-use">Acceptable Use Policy</Link>. In particular, you may not use
        InvisiCue in job interviews, academic or professional exams, certifications, assessments, or any setting where
        receiving outside assistance is prohibited or would mislead others about your own knowledge or abilities.
      </p>

      <h2>4. Recording, transcription and consent</h2>
      <p>
        Laws in many places (including some U.S. states, the EU, the UK and India) regulate recording or transcribing
        conversations and may require all participants&apos; consent. If you turn on live answers or transcription, you
        are solely responsible for providing any required notice and obtaining any required consent. InvisiCue provides
        a disclosure feature to help, but using it does not guarantee compliance.
      </p>

      <h2>5. Your content</h2>
      <p>
        You keep ownership of the notes, documents and other content you add (&ldquo;Your Content&rdquo;) and the
        transcripts and summaries generated for you. You grant us a limited license to host, process and display Your
        Content only to provide and secure the Services. We do not use Your Content to train AI models. You confirm you
        have the rights to upload Your Content.
      </p>

      <h2>6. Plans, payment and cancellation</h2>
      <ul>
        <li>Paid plans are billed in advance on a monthly or yearly basis and renew automatically until cancelled.</li>
        <li>You can cancel anytime in your account; access continues until the end of the paid period.</li>
        <li>Fees are non-refundable except where required by law, or as stated at purchase.</li>
        <li>We may change prices with at least 30 days&apos; notice before your next renewal.</li>
        <li>Prices exclude taxes, which you are responsible for where applicable.</li>
      </ul>

      <h2>7. Free session and early access</h2>
      <p>
        New users can start one free 30-minute session. We ask for a payment card first, limited to one free session per
        card. The 30 minutes run continuously from the moment you start them in the app. We don&apos;t charge the card when
        the session ends, and it doesn&apos;t turn into a paid plan unless you choose one.
      </p>
      <p>
        Free and early-access features are provided as they are and may change, be limited or end. We&apos;ll try to give
        notice of significant changes.
      </p>

      <h2>8. Our intellectual property</h2>
      <p>
        The Services, including software, design, logos and the InvisiCue name, belong to InvisiCue and its licensors.
        We grant you a personal, non-exclusive, non-transferable license to use the desktop app according to these Terms.
        Don&apos;t copy, reverse engineer, resell or create derivative works of the Services except where the law allows.
      </p>

      <h2>9. Feedback</h2>
      <p>If you send us ideas or feedback, we may use them without obligation to you.</p>

      <h2>10. Suspension and termination</h2>
      <p>
        You can stop using the Services anytime. We may suspend or terminate your access if you breach these Terms or the
        Acceptable Use Policy, if required by law, or to protect users or the Services. On termination you can export
        Your Content for 30 days unless the termination was for serious misuse.
      </p>

      <h2>11. Disclaimers</h2>
      <p>
        To the extent permitted by law, the Services are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
        without warranties of any kind, including merchantability, fitness for a particular purpose and
        non-infringement. We don&apos;t warrant that the Services will be uninterrupted or error-free, that AI suggestions
        will be accurate, or that every third-party app will exclude the overlay from screen capture in every
        configuration. Use the share check before important calls.
      </p>

      <h2>12. Limitation of liability</h2>
      <p>
        To the extent permitted by law, InvisiCue will not be liable for indirect, incidental, special, consequential or
        punitive damages, or lost profits, revenue or data. Our total liability for any claim relating to the Services is
        limited to the greater of the amount you paid us in the 12 months before the claim or USD 100. Nothing in these
        Terms limits liability that cannot be limited by law.
      </p>

      <h2>13. Indemnity</h2>
      <p>
        You will defend and indemnify InvisiCue against claims arising from Your Content, your use of the Services in
        breach of these Terms, or your failure to give notice or obtain consent required by law.
      </p>

      <h2>14. Governing law and disputes</h2>
      <p>
        These Terms are governed by the laws of India, and the courts of New Delhi, India have exclusive jurisdiction,
        except that consumers may also have the benefit of mandatory laws and courts of their country of residence.
      </p>

      <h2>15. Changes to these Terms</h2>
      <p>
        We may update these Terms. We&apos;ll post the new version here and, for material changes, notify you at least 15
        days before they take effect. Continuing to use the Services after that means you accept the changes.
      </p>

      <h2>16. Contact</h2>
      <p>
        Questions about these Terms: <a href={`mailto:${e}`}>{e}</a>.
      </p>
    </LegalPage>
  );
}
