import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { WaitlistForm } from "@/components/WaitlistForm";
import { DOWNLOADS, IS_LIVE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Download InvisiCue for Mac and Windows",
  description:
    "Download InvisiCue, the private presenter overlay for macOS and Windows. Early access opens with our Product Hunt launch on December 22, 2026. Join the waitlist.",
  alternates: { canonical: "/download" },
};

const platforms = [
  {
    os: "macOS",
    key: "mac" as const,
    status: "Early access",
    req: ["macOS 13 Ventura or later", "Apple silicon (M1 or newer) or Intel", "8 GB RAM recommended", "Microphone and system audio permission for live answers (system audio needs macOS 14.2+)"],
  },
  {
    os: "Windows",
    key: "windows" as const,
    status: "Early access",
    req: ["Windows 10 version 2004 or later, or Windows 11", "64-bit (x64 or ARM64)", "8 GB RAM recommended", "Microphone access for live answers"],
  },
  {
    os: "Linux",
    key: "linux" as const,
    status: "Beta",
    req: ["Ubuntu 22.04+ or similar (AppImage, .deb)", "64-bit (x64)", "Linux can't hide windows from screen share: share a single window instead", "Microphone access for live answers"],
  },
];

const setup = [
  { t: "Install and sign in", d: "Download the installer, open it and sign in with your work email." },
  { t: "Allow permissions", d: "Grant microphone (and on macOS, system audio) access if you want live answers. Notes-only mode needs no permissions." },
  { t: "Run the share check", d: "Open the share check to confirm the overlay is hidden from your meeting app before your first call." },
  { t: "Add your docs", d: "Import speaker notes from your deck and upload the files you get asked about most." },
];

export default function DownloadPage() {
  return (
    <>
      <PageHeader
        eyebrow="Download"
        title="InvisiCue for Mac and Windows"
        intro="Early access opens with our Product Hunt launch on December 22, 2026. Join the waitlist and we'll email your download link."
      />
      <section className="mx-auto max-w-5xl px-5 py-14">
        <div className="flex justify-center">
          <WaitlistForm source="download" />
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {platforms.map((p) => (
            <article key={p.os} className="rounded-3xl p-7 ring-1 ring-black/10">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">{p.os}</h2>
                <span className="rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-cue-dark">{p.status}</span>
              </div>
              <h3 className="mt-5 text-sm font-semibold uppercase tracking-wider text-grey">System requirements</h3>
              <ul className="mt-3 space-y-2 text-slate">
                {p.req.map((r) => (
                  <li key={r} className="flex gap-2.5"><span className="text-cue" aria-hidden>•</span>{r}</li>
                ))}
              </ul>
              {IS_LIVE && DOWNLOADS[p.key] ? (
                <a
                  href={DOWNLOADS[p.key]}
                  className="mt-7 block w-full rounded-full bg-cue px-5 py-3 text-center text-sm font-semibold text-white hover:bg-cue-dark"
                >
                  Download for {p.os}
                </a>
              ) : (
                <button disabled className="mt-7 w-full cursor-not-allowed rounded-full bg-mist px-5 py-3 text-sm font-semibold text-grey">
                  Download available Dec 22
                </button>
              )}
            </article>
          ))}
        </div>

        <h2 className="mt-16 text-2xl font-bold tracking-tight">Setting up takes about two minutes</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-4">
          {setup.map((s, i) => (
            <li key={s.t} className="rounded-2xl bg-mist p-5">
              <span className="text-sm font-bold text-cue">Step {i + 1}</span>
              <h3 className="mt-1 font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate">{s.d}</p>
            </li>
          ))}
        </ol>

        <p className="mt-12 text-sm leading-6 text-slate">
          Supported meeting apps: Zoom, Microsoft Teams, Google Meet (Chrome, Edge, Safari), Webex and Slack huddles. By
          downloading InvisiCue you agree to our <Link href="/terms" className="text-cue underline">Terms of Service</Link> and{" "}
          <Link href="/acceptable-use" className="text-cue underline">Acceptable Use Policy</Link>. Questions?{" "}
          <Link href="/contact" className="text-cue underline">Contact us</Link>.
        </p>
      </section>
    </>
  );
}
