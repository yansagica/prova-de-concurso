export function BrandLogo({
  className = "",
  inverse = false,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 44 44"
        className="h-10 w-10 shrink-0"
        role="img"
        aria-label="QuestãoProva"
      >
        <rect x="3" y="3" width="38" height="38" rx="10" fill="#0B2D63" />
        <path
          d="M14 14h10M14 21h7M14 28h5"
          stroke="#BFDBFE"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="m23.5 29.5 4.2 4.2L37 24.4"
          fill="none"
          stroke="#00C27A"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`text-[19px] font-extrabold leading-none tracking-[-0.035em] ${
          inverse ? "text-white" : "text-slate-950"
        }`}
      >
        Questão<span className={inverse ? "text-emerald-300" : "text-blue-800"}>Prova</span>
      </span>
    </span>
  );
}
