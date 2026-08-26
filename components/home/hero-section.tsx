"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { SliderItem } from "@/lib/server-api";
import { Search } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface HeroSectionProps {
  sliders: SliderItem[];
}

export function HeroSection({ sliders }: HeroSectionProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const currentSlide = sliders[0] || {
    title: "Adventure Beyond the Ordinary",
    subtitle: "Nepal • Trekking • Climbing • Expeditions",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=90",
    button_text: "Explore Treks",
    link: "/trips",
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/trips?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/trips");
    }
  };

  return (
    <section className="relative w-full h-[620px] sm:h-[660px] lg:h-[700px] flex items-center overflow-hidden">
      {/* Background Image */}
      <Image
        src={getImageUrl(currentSlide.image)}
        alt={currentSlide.title || "Hero background"}
        fill
        priority
        sizes="100vw"
        className="object-cover transition-transform duration-1000 scale-105"
      />

      {/* Dark Ambient Gradient Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(3, 25, 43, 0.88) 0%, rgba(3, 25, 43, 0.55) 55%, rgba(3, 25, 43, 0.15) 100%)",
        }}
      />

      {/* Content Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10 py-12">
        <div className="max-w-2xl space-y-6">
          {/* Subtitle Badge / Tag */}
          <p className="font-poppins font-bold text-xs sm:text-[13px] tracking-[1.8px] text-[#F6FFF8] uppercase drop-shadow-sm">
            {currentSlide.subtitle || "Nepal • Trekking • Climbing • Expeditions"}
          </p>

          {/* Main Hero Headline */}
          <h1 className="font-clash font-bold text-4xl sm:text-5xl lg:text-[64px] text-white leading-[1.05] tracking-tight drop-shadow-md">
            {currentSlide.title || "Adventure Beyond the Ordinary"}
          </h1>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              href={currentSlide.link || "/trips"}
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white hover:bg-gray-100 text-[#073B63] font-poppins font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {currentSlide.button_text || "Explore Treks"}
            </Link>

            <Link
              href="/destinations"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-xs font-poppins font-bold text-sm transition-all duration-200"
            >
              Find next adventure
            </Link>
          </div>

          {/* Floating Search Bar */}
          <div className="pt-4 max-w-lg">
            <form
              onSubmit={handleSearch}
              className="flex items-center justify-between p-1.5 sm:p-2 bg-white/80 backdrop-blur-md rounded-md sm:rounded-lg shadow-2xl border border-white/40"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trip here ..."
                className="w-full px-3 sm:px-4 py-2 bg-transparent text-[#073B63] placeholder-[#073B63]/70 font-poppins font-medium text-sm sm:text-[15px] focus:outline-hidden"
              />
              <button
                type="submit"
                aria-label="Search"
                className="p-2.5 sm:p-3 bg-[#073B63] hover:bg-[#136CA7] text-white rounded-md transition-colors shrink-0 shadow-xs"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
