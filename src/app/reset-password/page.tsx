import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Choose a new password</h1>
      <Suspense fallback={<p className="mt-6 text-slate">Loading…</p>}>
        <Reset />
      </Suspense>
    </section>
  );
}

/** The reset link signs the user in first, so a signed-in user is required here. */
async function Reset() {
  const user = await getUser();
  if (!user) redirect("/login?error=1");
  return <ResetForm email={user.email ?? ""} />;
}
