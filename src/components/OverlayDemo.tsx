/* A drawn product preview: what the presenter sees vs. what the audience sees. Pure HTML/CSS so it stays crisp and readable by crawlers. */

function Slide() {
  return (
    <div className="p-5">
      <p className="text-[15px] font-bold">Q4 growth plan</p>
      <div className="mt-4 flex h-28 items-end gap-2.5 border-b-2 border-black/5">
        <div className="h-[35%] w-7 rounded-t-md bg-lavender" />
        <div className="h-[52%] w-7 rounded-t-md bg-lavender" />
        <div className="h-[70%] w-7 rounded-t-md bg-lavender" />
        <div className="h-full w-7 rounded-t-md bg-cue" />
      </div>
      <div className="mt-3 h-2 w-2/3 rounded-full bg-black/5" />
      <div className="mt-2 h-2 w-1/2 rounded-full bg-black/5" />
    </div>
  );
}

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex h-8 items-center gap-1.5 border-b border-black/5 bg-[#F7F7FA] px-3 text-[11px] text-grey">
      <span className="size-2 rounded-full bg-black/10" />
      <span className="size-2 rounded-full bg-black/10" />
      <span className="size-2 rounded-full bg-black/10" />
      <span className="ml-2">{title}</span>
    </div>
  );
}

export function OverlayDemo() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <figure>
        <figcaption className="mb-2 text-xs font-bold uppercase tracking-wider text-cue">What you see</figcaption>
        <div className="relative overflow-hidden rounded-2xl border border-lavender bg-white shadow-xl shadow-cue/10">
          <WindowBar title="Q4 Roadmap · sharing entire screen" />
          <Slide />
          <div className="absolute right-3 top-11 w-[56%] rounded-xl border-2 border-dashed border-cue bg-cue/10 p-2.5 backdrop-blur-sm">
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-cue">
              <span className="size-1.5 rounded-full bg-cue" /> Only visible to you
            </p>
            <p className="rounded-lg bg-white px-2.5 py-1.5 text-[12px] leading-snug">
              <b>Next:</b> 38% QoQ growth came from the EU launch
            </p>
            <p className="mt-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[12px] leading-snug">
              <b className="text-cue">Q:</b> &ldquo;Is SSO included?&rdquo; → Yes, SAML on Enterprise.
              <span className="mt-1 block text-[10px] font-semibold text-cue">Security FAQ · §4</span>
            </p>
          </div>
        </div>
      </figure>
      <figure>
        <figcaption className="mb-2 text-xs font-bold uppercase tracking-wider text-slate">What your audience sees</figcaption>
        <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl shadow-black/5">
          <WindowBar title="Q4 Roadmap · sharing entire screen" />
          <Slide />
          <span className="absolute bottom-3 right-3 rounded-full bg-success/10 px-3 py-1 text-[11px] font-semibold text-success">
            ✓ Just your slides
          </span>
        </div>
      </figure>
    </div>
  );
}
