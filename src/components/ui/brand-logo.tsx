export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-800 text-white shadow-sm shadow-blue-900/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M9 12.75L11.25 15L15.75 9.75"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="3.75"
            y="3.75"
            width="16.5"
            height="16.5"
            rx="4"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </span>
      <span className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">
        Questão<span className="text-blue-800">Prova</span>
      </span>
    </span>
  );
}
