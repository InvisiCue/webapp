import { PageHeader } from "./PageHeader";
import { site } from "@/lib/site";

export function LegalPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader eyebrow="Legal" title={title} intro={intro} />
      <article className="prose-legal mx-auto max-w-3xl px-5 py-14">
        <p className="text-sm">
          <strong>Last updated:</strong> {site.legalUpdated}
        </p>
        {children}
      </article>
    </>
  );
}
