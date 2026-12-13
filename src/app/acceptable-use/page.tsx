import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Acceptable Use Policy",
  description: "What you can and can't do with InvisiCue, including our ban on use in job interviews and exams.",
  alternates: { canonical: "/acceptable-use" },
};

export default function AcceptableUse() {
  return (
    <LegalPage title="Acceptable Use Policy" intro="InvisiCue is for presenters who want to be prepared. Here's where we draw the line.">
      <h2>Good uses</h2>
      <ul>
        <li>Sales demos, discovery calls and customer meetings</li>
        <li>Engineering reviews, roadmap and incident readouts</li>
        <li>Investor pitches, board updates and internal all-hands</li>
        <li>Webinars, trainings, workshops and talks</li>
      </ul>

      <h2>Prohibited uses</h2>
      <p>You may not use InvisiCue to:</p>
      <ul>
        <li>get assistance during job interviews, hiring assessments or coding tests;</li>
        <li>get assistance during school, university, professional or certification exams, or any test or contest where outside help is not allowed;</li>
        <li>impersonate another person or misrepresent your identity, credentials or qualifications;</li>
        <li>record or transcribe people without the notice or consent required by law;</li>
        <li>process data you don&apos;t have the right to use, or highly sensitive data such as health or payment card data without our written agreement;</li>
        <li>harass, defraud or deceive people, or break any law;</li>
        <li>attempt to bypass usage limits, probe or disrupt our systems, or reverse engineer the Services;</li>
        <li>resell or provide the Services to others without our permission.</li>
      </ul>

      <h2>Transparency</h2>
      <p>
        When live transcription is on, we strongly encourage you to use the built-in disclosure message. Team admins can
        require it for their workspace.
      </p>

      <h2>Enforcement</h2>
      <p>
        We may investigate suspected violations and suspend or terminate accounts that break this policy, without refund
        for serious or repeated violations.
      </p>

      <h2>Report misuse</h2>
      <p>
        Email <a href={`mailto:${site.emails.legal}`}>{site.emails.legal}</a> with details.
      </p>
    </LegalPage>
  );
}
