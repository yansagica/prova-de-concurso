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
      className={`relative block aspect-[3.05] h-12 overflow-hidden sm:h-16 lg:h-[72px] ${inverse ? "rounded-2xl bg-white" : ""} ${className}`}
    >
      <Image
        src="/images/logo-questaoprova-v2.jpg"
        alt="QuestãoProva"
        fill
        priority
        sizes="240px"
        className="object-contain object-left"
      />
    </span>
  );
}
