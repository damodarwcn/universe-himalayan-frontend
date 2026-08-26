"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { DestinationItem, SiteSettings } from "@/lib/server-api";
import { Heart } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface RegionsGridProps {
  destinations: DestinationItem[];
  settings?: SiteSettings;
}

export function RegionsGrid({ destinations, settings }: RegionsGridProps) {
  const tag = settings?.homepage_regions_tag || "Explore your ways";
  const title = settings?.homepage_regions_title || "Discover the Himalayan Regions";

  // Ensure we have at least 4 destinations for rich slider demo
  const allDestinations = destinations.length >= 4 ? destinations : [
    ...destinations,
    { id: 101, name: "Dolpo Region", slug: "dolpo-region", description: "Remote hidden valleys", image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80", trips_count: 12 },
    { id: 102, name: "Kanchenjunga", slug: "kanchenjunga-region", description: "Third highest peak trails", image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80", trips_count: 8 },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(4);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, allDestinations.length - itemsPerView);

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 overflow-hidden">
      {/* Header Centered */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <p className="font-poppins font-semibold text-xs uppercase tracking-[1.6px] text-[#32A85A]">
          {tag}
        </p>
        <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[42px] text-[#172B3A] tracking-tight mt-1">
          {title}
        </h2>
      </div>

      {/* Sliding Track */}
      <div
        data-animate="card-grid"
        className="relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
          }}
        >
          {allDestinations.map((dest) => {
            const img = getImageUrl(dest.image || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80");
            const trekCount = dest.trips_count || 24;

            return (
              <div
                key={dest.id}
                className="px-3 shrink-0"
                style={{ width: `${100 / itemsPerView}%` }}
              >
                <Link
                  href={`/destinations/${dest.slug}`}
                  className="group relative block h-[390px] rounded-[18px] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer"
                >
                  {/* Background Image */}
                  <Image
                    src={img}
                    alt={dest.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    aria-label="Add to favorites"
                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-red-500 flex items-center justify-center shadow-md z-10 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                  </button>

                  {/* Bottom Gradient Overlay */}
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-6 z-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(3, 25, 43, 0) 0%, rgba(3, 25, 43, 0.45) 50%, rgba(3, 25, 43, 0.94) 100%)",
                    }}
                  >
                    <div className="space-y-1">
                      <h3 className="font-clash font-semibold text-2xl text-white leading-snug group-hover:text-emerald-300 transition-colors">
                        {dest.name}
                      </h3>
                      <p className="font-poppins font-semibold text-base text-white/80 capitalize">
                        {trekCount} treks
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Indicator Dots */}
      <div className="flex items-center justify-center gap-2 mt-8">
        {[0, 1, 2].map((idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(Math.min(idx, maxIndex))}
            aria-label={`Slide ${idx + 1}`}
            className={`h-3 rounded-full transition-all ${
              currentIndex === idx || (idx === 2 && currentIndex >= 2)
                ? "bg-[#32A85A] w-6"
                : "bg-[#B7B6B6] w-3 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
