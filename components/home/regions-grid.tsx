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

  // Only use dynamic destinations from API
  const allDestinations = destinations;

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

  if (allDestinations.length === 0) {
    return null;
  }

  const numDots = Math.min(6, maxIndex + 1);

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
            const img = getImageUrl(dest.image || "");
            const tripsCount =
              typeof dest.trips_count === "number"
                ? dest.trips_count
                : Number(dest.trips_count) || 0;
            const trekCountText = `${tripsCount} ${tripsCount === 1 ? "trek" : "treks"}`;

            return (
              <div
                key={dest.id}
                className="px-3 shrink-0"
                style={{ width: `${100 / itemsPerView}%` }}
              >
                <Link
                  href={`/destinations/${dest.slug}`}
                  className="group relative block h-[390px] rounded-[18px] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer bg-gray-900"
                >
                  {/* Background Image */}
                  {img ? (
                    <Image
                      src={img}
                      alt={dest.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#073B63] to-[#136CA7]" />
                  )}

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
                      {trekCountText && (
                        <p className="font-poppins font-semibold text-base text-white/80 capitalize">
                          {trekCountText}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Indicator Dots */}
      {numDots > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: numDots }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-3 rounded-full transition-all ${
                currentIndex === idx
                  ? "bg-[#32A85A] w-6"
                  : "bg-[#B7B6B6] w-3 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
