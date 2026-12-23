import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { WaitlistForm } from "@/components/WaitlistForm";
import { formatDate, posts, type Block } from "@/lib/posts";
import { publishedPost, publishedPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}


export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    authors: [{ name: post.author }],
    openGraph: { type: "article", title: post.title, description: post.description, url: `/blog/${post.slug}`, publishedTime: post.date, modifiedTime: post.updated ?? post.date, authors: [post.author] },
  };
}

/** Turns [words](url) into links. Everything else stays plain text. */
function Rich({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (!m) return part;
    return m[2].startsWith("/") ? (
      <Link key={i} href={m[2]}>{m[1]}</Link>
    ) : (
      <a key={i} href={m[2]} target="_blank" rel="noopener">{m[1]}</a>
    );
  });
}

function Render({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2>{block.text}</h2>;
    case "p":
      return <p><Rich text={block.text} /></p>;
    case "ul":
      return <ul>{block.items.map((i) => <li key={i}><Rich text={i} /></li>)}</ul>;
    case "ol":
      return <ol className="my-3 list-decimal space-y-1.5 pl-6 text-slate">{block.items.map((i) => <li key={i}><Rich text={i} /></li>)}</ol>;
    case "table":
      return (
        <div className="my-6 overflow-x-auto rounded-2xl ring-1 ring-black/10">
          <table className="w-full min-w-[30rem] text-left text-[15px]">
            <thead className="bg-mist text-ink">
              <tr>{block.head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-t border-black/5 align-top">
                  {row.map((c, i) =>
                    i === 0 ? <th key={i} scope="row" className="px-4 py-3 font-medium text-ink">{c}</th> : <td key={i} className="px-4 py-3 text-slate"><Rich text={c} /></td>,
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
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
  const post = await publishedPost(slug);
  if (!post) notFound();

  const more = (await publishedPosts()).filter((p) => p.slug !== post.slug).slice(0, 2);

  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    image: `${site.url}/blog/${post.slug}/opengraph-image`,
    author: { "@type": "Person", name: post.author, url: `${site.url}/about` },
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
          {post.updated && post.updated !== post.date && <> · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></>}
        </p>
        <div className="prose-legal mt-8 text-[17px]">
          {post.body.map((b, i) => (
            <Render key={i} block={b} />
          ))}
        </div>
        <div className="mt-14 rounded-3xl bg-mist p-7">
          <h2 className="text-xl font-bold">Try InvisiCue</h2>
          <p className="mt-2 text-slate">Private speaker notes and live answers from your docs, kept out of screen share.</p>
          <div className="mt-5">
            <WaitlistForm source={`blog-${post.slug}`} />
          </div>
        </div>
        {more.length > 0 && (
          <nav aria-label="More posts" className="mt-12">
            <h2 className="text-lg font-bold">Read next</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {more.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="block h-full rounded-2xl p-5 font-semibold leading-snug ring-1 ring-black/10 transition hover:ring-cue">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
    </>
  );
}
