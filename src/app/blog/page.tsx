import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { formatDate, posts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "Guides on presenting over video calls, handling tough questions on sales calls, and building InvisiCue.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default function BlogIndex() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader eyebrow="Blog" title="Present with confidence" intro="Practical guides for presenting on video calls, plus notes from building InvisiCue." />
      <section className="mx-auto grid max-w-5xl gap-6 px-5 py-14 md:grid-cols-3">
        {sorted.map((p) => (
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
