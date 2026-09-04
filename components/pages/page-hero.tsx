import Image from "next/image";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  fallbackImage?: string;
  eyebrowIcon?: React.ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  fallbackImage,
  eyebrowIcon,
}: PageHeroProps) {
  return (
    <section className="relative w-full h-[280px] sm:h-[340px] flex items-center justify-center overflow-hidden bg-[#073B63]">
      <Image
        src={image || fallbackImage || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=90"}
        alt={title}
        fill
        priority
        className="object-cover opacity-35"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white space-y-3 z-10">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            {eyebrowIcon}
            <span>{eyebrow}</span>
          </div>
        )}
        <h1 className="font-clash font-bold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto font-normal">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
