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
    <section className="mx-auto flex max-w-md flex-col px-5 py-16">
      {AUTH_CONFIGURED ? (
        <Suspense>
          <LoginForm />
        </Suspense>
      ) : (
        <>
          <h1 className="text-3xl font-bold tracking-tight">Sign in to InvisiCue</h1>
          <p className="mt-6 rounded-2xl bg-mist p-5 text-sm leading-6 text-slate">
            {process.env.NODE_ENV === "development"
              ? "Supabase isn't connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to webapp/.env.local, then restart npm run dev."
              : "Accounts open at launch on December 28."}
          </p>
        </>
      )}
    </section>
  );
}
