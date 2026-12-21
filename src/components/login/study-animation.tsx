export function StudyAnimation({ className = "absolute bottom-5 right-5 z-10" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <div className="relative h-28 w-36 rounded-3xl border border-white/35 bg-white/15 shadow-[0_20px_45px_rgba(0,0,0,0.25)] backdrop-blur-md">
        <span className="study-chip absolute -left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-emerald-400 text-xs font-black text-emerald-950 shadow-lg">A</span>
        <span className="study-chip study-chip-delay absolute -right-3 top-8 grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-black text-blue-900 shadow-lg">B</span>
        <span className="study-chip study-chip-delay-2 absolute bottom-2 left-4 grid h-7 w-7 place-items-center rounded-full bg-blue-500 text-[11px] font-black text-white shadow-lg">✓</span>

        <svg viewBox="0 0 160 110" className="absolute inset-0 m-auto h-24 w-32 drop-shadow-[0_10px_16px_rgba(0,0,0,0.25)]">
          <path d="M80 28 C62 16 38 14 18 20 V88 C38 82 62 84 80 96 C98 84 122 82 142 88 V20 C122 14 98 16 80 28Z" fill="#0B2D63" />
          <path d="M80 32 C64 21 42 19 24 24 V84 C42 79 64 81 80 91Z" fill="#FFFFFF" />
          <path d="M80 32 C96 21 118 19 136 24 V84 C118 79 96 81 80 91Z" fill="#EFF6FF" />
          <g className="study-page">
            <path d="M80 32 C96 21 118 19 136 24 V84 C118 79 96 81 80 91Z" fill="#FFFFFF" />
            <path d="M92 38 H126 M92 50 H122 M92 62 H116" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round" />
          </g>
          <path d="M36 38 H66 M36 50 H62 M36 62 H56" stroke="#BFDBFE" strokeWidth="4" strokeLinecap="round" />
          <path className="study-check" d="M103 69 l7 7 l14-16" fill="none" stroke="#00A86B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M80 32 V91" stroke="#CBD5E1" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
