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
      className={`relative block aspect-[3.05] h-11 overflow-hidden sm:h-12 ${inverse ? "rounded-2xl bg-white" : ""} ${className}`}
    >
      <Image
        src="/images/logo-questaoprova-v2.jpg"
        alt="QuestãoProva"
        fill
        priority
        sizes="180px"
        className="scale-[1.25] object-cover object-[50%_48%]"
      />
    </span>
  );
}
