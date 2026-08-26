import Link from "next/link";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { SiteSettings } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";

interface MountainCtaProps {
  settings: SiteSettings;
}

export function MountainCta({ settings }: MountainCtaProps) {
  const title = settings?.homepage_cta_title || "Where Will the Mountains Take You?";
  const desc = settings?.homepage_cta_desc || "Your next Himalayan adventure is closer than you think. Let our local guides customize the perfect route for you.";
  const btnText = settings?.homepage_cta_btn_text || "Talk to an Expert";
  const rawWa = settings?.homepage_cta_whatsapp || settings?.site_whatsapp || "+977 9851000000";
  const whatsappNumber = rawWa.replace(/\D/g, "") || "9779851000000";
  const bgImg = getImageUrl(settings?.homepage_cta_bg_image) || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=85";

  return (
    <section data-animate="mountain-cta" className="relative w-full h-[460px] sm:h-[520px] flex items-center justify-center overflow-hidden">
      {/* Background Image with mountain prayer flags */}
      <Image
        src={bgImg}
        alt="Himalayan mountains"
        fill
        sizes="100vw"
        className="object-cover"
      />

      {/* Dark tint overlay */}
      <div className="absolute inset-0 bg-[#03192B]/75 backdrop-blur-[1px]" />

      {/* Content */}
      <div data-animate="cta-content" className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white space-y-6 z-10">
        <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[50px] leading-tight text-white tracking-tight drop-shadow-md">
          {title}
        </h2>

        <p className="font-poppins font-normal text-base sm:text-lg lg:text-xl text-white/90 max-w-xl mx-auto drop-shadow-sm">
          {desc}
        </p>

        <div className="pt-2">
          <Link
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white font-poppins font-bold text-base shadow-xl hover:shadow-2xl transition-all duration-200"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{btnText}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
