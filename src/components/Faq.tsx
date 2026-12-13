import { faqs } from "@/lib/site";

export function Faq() {
  return (
    <div className="divide-y divide-black/10 rounded-3xl bg-white ring-1 ring-black/10">
      {faqs.map((f) => (
        <details key={f.q} className="group px-6 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
            <h3>{f.q}</h3>
            <span className="text-xl text-cue transition group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <p className="mt-3 leading-7 text-slate">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
