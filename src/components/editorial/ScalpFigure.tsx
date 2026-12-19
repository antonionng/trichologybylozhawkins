export function ScalpFigure() {
  return (
    <figure className="border-t border-brand-graphite/15 pt-4 pr-14 lg:pr-0">
      <svg viewBox="0 0 280 160" className="h-auto w-full text-brand-graphite" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.15">
          <ellipse className="editorial-draw" pathLength="1" cx="92" cy="82" rx="42" ry="50" />
          <path className="editorial-draw" pathLength="1" d="M64 46c10-18 46-18 56 0" />
          <path className="editorial-draw" pathLength="1" d="M92 34v96M62 78h60" />
          <circle cx="92" cy="48" r="2" fill="currentColor" stroke="none" />
          <circle cx="70" cy="70" r="2" fill="currentColor" stroke="none" />
          <circle cx="114" cy="70" r="2" fill="currentColor" stroke="none" />
          <circle cx="92" cy="96" r="2" fill="currentColor" stroke="none" />
          <circle cx="92" cy="122" r="2" fill="currentColor" stroke="none" />
        </g>
        <g className="font-mono" fill="currentColor" fontSize="8">
          <text x="156" y="48">01 Crown</text>
          <text x="156" y="68">02 Hairline</text>
          <text x="156" y="88">03 Part</text>
          <text x="156" y="108">04 Temples</text>
          <text x="156" y="128">05 Nape</text>
        </g>
      </svg>
      <figcaption className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#4A433C]">
        Fig. 01. Five points to look at before you advise.
      </figcaption>
    </figure>
  );
}
