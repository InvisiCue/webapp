import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { WaitlistForm } from "@/components/WaitlistForm";
import { formatDate, getPost, posts, type Block } from "@/lib/posts";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}


export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    authors: [{ name: post.author }],
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date, authors: [post.author] },
  };
}

function Render({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2>{block.text}</h2>;
    case "p":
      return <p>{block.text}</p>;
    case "ul":
      return <ul>{block.items.map((i) => <li key={i}>{i}</li>)}</ul>;
    case "ol":
      return <ol className="my-3 list-decimal space-y-1.5 pl-6 text-slate">{block.items.map((i) => <li key={i}>{i}</li>)}</ol>;
    case "tip":
      return (
        <aside className="my-6 rounded-2xl border-l-4 border-cue bg-mist px-5 py-4 text-ink">
          <strong>Tip: </strong>
          {block.text}
        </aside>
      );
  }
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: post.author },
    publisher: { "@id": `${site.url}/#organization` },
    mainEntityOfPage: `${site.url}/blog/${post.slug}`,
    keywords: post.tags.join(", "),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${site.url}/blog/${post.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={[ld, crumbs]} />
      <article className="mx-auto max-w-2xl px-5 py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-grey">
          <Link href="/blog" className="hover:text-ink">Blog</Link> <span aria-hidden>/</span> {post.tags[0]}
        </nav>
        <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-balance">{post.title}</h1>
        <p className="mt-4 text-sm text-grey">
          By {post.author} · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
        </p>
        <div className="prose-legal mt-8 text-[17px]">
          {post.body.map((b, i) => (
            <Render key={i} block={b} />
          ))}
        </div>
        <div className="mt-14 rounded-3xl bg-mist p-7">
          <h2 className="text-xl font-bold">Try InvisiCue</h2>
          <p className="mt-2 text-slate">Private speaker notes and live answers from your docs, hidden from screen share.</p>
          <div className="mt-5">
            <WaitlistForm source={`blog-${post.slug}`} />
          </div>
        </div>
      </article>
    </>
  );
}
