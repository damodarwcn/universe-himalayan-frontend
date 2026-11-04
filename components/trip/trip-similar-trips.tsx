"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, Mountain, ArrowRight, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { TripItem } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";
import { useWishlistContext } from "@/lib/wishlist-context";

interface TripSimilarTripsProps {
  similarTrips?: TripItem[];
}

export function TripSimilarTrips({ similarTrips }: TripSimilarTripsProps) {
  const { toggle, has, hydrated } = useWishlistContext();

  // Hide section completely if no similar trips attached
  if (!similarTrips || similarTrips.length === 0) {
    return null;
  }

  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  const touchStartX = useRef<number | null>(null);

  // Update items per view based on viewport width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(3);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, similarTrips.length - itemsPerView);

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
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <div className="space-y-6 font-poppins text-gray-800 pt-8 border-t border-gray-200">
      {/* Header with Title and Carousel Controls */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
            Similar Trips You May Like
          </h3>
          <p className="text-[12.5px] sm:text-[13.5px] text-gray-500 mt-0.5">
            Discover other high-rated adventures in the same region and difficulty category.
          </p>
        </div>

        {/* Prev / Next Carousel Navigation */}
        <div className="flex items-center gap-2">
          {similarTrips.length > itemsPerView && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevSlide}
                disabled={currentIndex === 0}
                aria-label="Previous slide"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                  currentIndex === 0
                    ? "border-gray-200 text-gray-300 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400 shadow-xs"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={currentIndex >= maxIndex}
                aria-label="Next slide"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                  currentIndex >= maxIndex
                    ? "border-gray-200 text-gray-300 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400 shadow-xs"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <Link
            href="/trips"
            className="hidden md:inline-flex items-center gap-1.5 font-poppins font-semibold text-sm text-[#32A85A] hover:text-[#288849] transition-colors ml-2"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Carousel Track Container */}
      <div
        className="overflow-hidden relative"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${(currentIndex * 100) / itemsPerView}%)`,
          }}
        >
          {similarTrips.map((trip) => {
            const img = getImageUrl(
              trip.featured_image ||
                "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
            );
            const duration = trip.facts?.duration || "12 Days";
            const finalPrice =
              trip.discount > 0
                ? trip.default_price - (trip.default_price * trip.discount) / 100
                : trip.default_price;
            const isFav = hydrated && has(trip.id);

            return (
              <div
                key={trip.id}
                style={{ width: `${100 / itemsPerView}%` }}
                className="shrink-0 px-2 sm:px-3"
              >
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col h-full group">
                  {/* Image Container */}
                  <div className="relative w-full h-[200px] overflow-hidden bg-gray-100">
                    <Image
                      src={img}
                      alt={trip.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {/* Wishlist Heart */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggle(trip.id);
                      }}
                      aria-label="Add to wishlist"
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors ${
                        isFav
                          ? "bg-red-50 text-red-500"
                          : "bg-white/90 hover:bg-white text-gray-600 hover:text-red-500"
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? "fill-red-500" : ""}`}
                      />
                    </button>

                    {/* Discount Badge */}
                    {trip.discount > 0 && (
                      <span className="absolute top-3 left-3 bg-[#E84A3B] text-white text-[12.5px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                        {trip.discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3 text-[13.5px] text-gray-500 font-medium">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#32A85A]" />
                          <span>{duration}</span>
                        </div>
                        {trip.facts?.max_altitude && (
                          <div className="flex items-center gap-1">
                            <Mountain className="w-3.5 h-3.5 text-[#00456C]" />
                            <span>{trip.facts.max_altitude} m</span>
                          </div>
                        )}
                      </div>

                      <Link href={`/trips/${trip.slug}`}>
                        <h4 className="font-clash font-semibold text-sm text-[#172B3A] group-hover:text-[#00456C] transition-colors leading-snug line-clamp-2">
                          {trip.title}
                        </h4>
                      </Link>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-baseline justify-between">
                      <span className="text-[13px] text-gray-500">From</span>
                      <div className="flex items-baseline gap-1.5">
                        {trip.discount > 0 && (
                          <span className="text-[13px] text-gray-400 line-through">
                            US${trip.default_price.toLocaleString()}
                          </span>
                        )}
                        <span className="font-clash font-bold text-lg text-[#00456C]">
                          US${finalPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Dots (Mobile) */}
      {similarTrips.length > itemsPerView && (
        <div className="flex items-center justify-center gap-1.5 pt-2 sm:hidden">
          {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                currentIndex === idx ? "w-6 bg-[#00456C]" : "w-1.5 bg-gray-300"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
