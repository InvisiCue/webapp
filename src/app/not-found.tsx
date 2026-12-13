import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-cue">404</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">This page is invisible. Too invisible.</h1>
      <p className="mt-4 text-slate">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-cue px-5 py-3 font-semibold text-white">Back to home</Link>
    </section>
  );
}
