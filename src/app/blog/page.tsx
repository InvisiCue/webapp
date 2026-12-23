import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { formatDate } from "@/lib/posts";
import { publishedPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog: presenting, demos and sales calls",
  description: "Guides on presenting over video calls, handling tough questions on sales calls, and building InvisiCue.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default async function BlogIndex() {
  const [latest, ...rest] = await publishedPosts();
  return (
    <>
      <PageHeader eyebrow="Blog" title="Present with confidence" intro="Practical guides for presenting on video calls, plus notes from building InvisiCue." />
      <section className="mx-auto grid max-w-5xl gap-6 px-5 py-14 md:grid-cols-3">
        {latest && (
          <article className="relative rounded-3xl bg-ink p-8 text-white transition hover:ring-2 hover:ring-cue md:col-span-3 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-cue-light">Latest · {latest.tags[0]}</p>
            <h2 className="mt-3 max-w-2xl text-2xl font-bold leading-snug text-balance md:text-3xl">
              <Link href={`/blog/${latest.slug}`} className="after:absolute after:inset-0">{latest.title}</Link>
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-white/70">{latest.description}</p>
            <p className="mt-5 text-xs text-white/50">
              <time dateTime={latest.date}>{formatDate(latest.date)}</time> · {latest.readingMinutes} min read
            </p>
          </article>
        )}
        {rest.map((p) => (
          <article key={p.slug} className="relative flex flex-col rounded-3xl p-7 ring-1 ring-black/10 transition hover:ring-cue">
            <p className="text-xs font-semibold uppercase tracking-wider text-cue">{p.tags[0]}</p>
            <h2 className="mt-3 text-lg font-semibold leading-snug">
              <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
            </h2>
            <p className="mt-3 flex-1 text-sm leading-6 text-slate">{p.description}</p>
            <p className="mt-5 text-xs text-grey">
              <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.readingMinutes} min read
            </p>
          </article>
        ))}
      </section>
    </>
  );
}
