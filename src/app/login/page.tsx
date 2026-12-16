import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { AUTH_CONFIGURED } from "@/lib/config";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your InvisiCue account.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col px-5 py-20">
      <h1 className="text-3xl font-bold tracking-tight">Sign in to InvisiCue</h1>
      <p className="mt-2 text-slate">Use Google or get a one-time sign-in link by email. New here? This creates your free account.</p>
      <div className="mt-8">
        {AUTH_CONFIGURED ? (
          <Suspense>
            <LoginForm />
          </Suspense>
        ) : (
          <p className="rounded-2xl bg-mist p-5 text-sm text-slate">Accounts open at launch on December 22.</p>
        )}
      </div>
    </section>
  );
}
