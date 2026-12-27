import Image from "next/image";

export function BrandLogo({
  className = "",
  inverse = false,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-2.5 ${inverse ? "rounded-2xl bg-white px-3 py-1.5" : ""} ${className}`}
      aria-label="Questão Concurso"
    >
      <span className="relative block aspect-[1.17] h-11 shrink-0 sm:h-14 lg:h-16">
        <Image
          src="/icon.png"
          alt=""
          fill
          priority
          sizes="80px"
          className="object-contain"
        />
      </span>
      <span className="leading-none">
        <span className="block text-[22px] font-extrabold tracking-tight text-slate-950 sm:text-[28px] lg:text-[32px]">
          Questão
        </span>
        <span className="block text-[22px] font-extrabold uppercase tracking-tight text-blue-800 sm:text-[28px] lg:text-[32px]">
          Concurso
        </span>
      </span>
    </span>
  );
}
