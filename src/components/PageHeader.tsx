export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <div className="bg-mist">
      <div className="mx-auto max-w-3xl px-5 py-16 text-center md:py-20">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-wider text-cue">{eyebrow}</p>}
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-balance md:text-5xl">{title}</h1>
        {intro && <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-slate text-pretty">{intro}</p>}
      </div>
    </div>
  );
}
