export function ScalpFigure() {
  return (
    <figure className="border-t border-brand-graphite/15 pt-4">
      <svg viewBox="0 0 280 160" className="h-auto w-full text-brand-graphite" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <ellipse className="editorial-draw" pathLength="1" cx="92" cy="78" rx="46" ry="54" />
          <path className="editorial-draw" pathLength="1" d="M70 40c8-16 36-16 46 2" />
          <path className="editorial-draw" pathLength="1" d="M58 70h68M92 28v100" />
          <circle cx="78" cy="62" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="106" cy="62" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="92" cy="86" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="74" cy="104" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="110" cy="104" r="2.2" fill="currentColor" stroke="none" />
        </g>
        <g className="font-mono" fill="currentColor" fontSize="8">
          <text x="156" y="48">01 Crown</text>
          <text x="156" y="68">02 Hairline</text>
          <text x="156" y="88">03 Part</text>
          <text x="156" y="108">04 Temples</text>
          <text x="156" y="128">05 Nape</text>
        </g>
      </svg>
      <figcaption className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-brand-graphite/55">
        Fig. 01. Five points to look at before you advise.
      </figcaption>
    </figure>
  );
}
