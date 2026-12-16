import type { Metadata } from "next";
import { Suspense } from "react";
import { OpenApp } from "./OpenApp";

export const metadata: Metadata = {
  title: "Return to the app",
  robots: { index: false, follow: false },
};

export default function DonePage() {
  return (
    <section className="mx-auto max-w-md px-5 py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">You&apos;re connected</h1>
      <p className="mt-3 text-slate">Your browser will ask to open InvisiCue. Allow it, then you can close this tab.</p>
      <Suspense>
        <OpenApp />
      </Suspense>
    </section>
  );
}
