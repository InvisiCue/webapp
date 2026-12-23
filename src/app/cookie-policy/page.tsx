import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Which cookies and similar technologies invisicue.com uses and how to control them.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy">
      <p>
        Cookies are small files stored by your browser. This policy explains which ones invisicue.com uses. The InvisiCue
        desktop app doesn&apos;t use browser cookies.
      </p>
      <h2>Cookies we use</h2>
      <ul>
        <li><strong>Strictly necessary:</strong> keep you signed in, remember your choices and protect forms from abuse. These can&apos;t be turned off.</li>
        <li><strong>How you found us:</strong> the name of the site that linked you here, kept in your browser until you close the tab and saved only if you create an account.</li>
        <li><strong>Analytics (optional):</strong> privacy-friendly, aggregated statistics about page visits. We only set these where allowed or with your consent.</li>
      </ul>
      <p>We don&apos;t use advertising or cross-site tracking cookies.</p>
      <h2>Managing cookies</h2>
      <p>
        You can block or delete cookies in your browser settings. Blocking strictly necessary cookies may stop parts of
        the site from working.
      </p>
      <h2>Contact</h2>
      <p>
        Questions: <a href={`mailto:${site.emails.privacy}`}>{site.emails.privacy}</a>.
      </p>
    </LegalPage>
  );
}
