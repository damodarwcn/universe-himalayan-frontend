"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { TripItem, SiteSettings } from "@/lib/server-api";
import { Heart, ArrowRight, MapPin, Calendar } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { useWishlistContext } from "@/lib/wishlist-context";

interface ExploreWaysProps {
  trips: TripItem[];
  settings?: SiteSettings;
}

export function ExploreWays({ trips, settings }: ExploreWaysProps) {
  const { toggle, has, hydrated } = useWishlistContext();

  const tag = settings?.homepage_explore_ways_tag || "Beyond the trail";
  const title = settings?.homepage_explore_ways_title || "Explore your ways";
  const linkText = settings?.homepage_explore_ways_link_text || "See all Destination";
  const linkUrl = settings?.homepage_explore_ways_link_url || "/destinations";

  let customTripsList = trips;
  if (settings?.homepage_explore_ways_ids) {
    try {
      const ids: number[] = JSON.parse(settings.homepage_explore_ways_ids);
      if (Array.isArray(ids) && ids.length > 0) {
        const matched = ids.map((id) => trips.find((t) => t.id === id)).filter(Boolean) as TripItem[];
        if (matched.length > 0) {
          customTripsList = matched;
        }
      }
    } catch {}
  }

  // Ensure we have at least 3 items for sliding demo
  const allTrips = customTripsList.length >= 3 ? customTripsList : [
    ...customTripsList,
    {
      id: 901,
      title: "Mera Peak Climbing & Trek",
      slug: "mera-peak-climbing",
      default_price: 2450,
      discount: 200,
      featured_image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
      facts: { duration: "18 Days", difficulty: "Strenuous" },
    },
    {
      id: 902,
      title: "Gokyo Lakes & Cho La Pass",
      slug: "gokyo-lakes-trek",
      default_price: 1890,
      discount: 150,
      featured_image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
      facts: { duration: "14 Days", difficulty: "Moderate" },
    },
  ];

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

  const maxIndex = Math.max(0, allTrips.length - itemsPerView);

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
    <section className="w-full bg-radial from-[rgba(7,59,99,0.06)] via-[rgba(11,89,149,0.04)] to-transparent py-10 sm:py-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-poppins font-semibold text-xs uppercase tracking-[1.7px] text-[#32A85A]">
              {tag}
            </p>
            <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[42px] text-[#172B3A] mt-1 tracking-tight">
              {title}
            </h2>
          </div>

          <Link
            href={linkUrl}
            className="inline-flex items-center gap-1.5 font-poppins font-semibold text-base text-[#32A85A] hover:text-[#288849] capitalize transition-colors group"
          >
            <span>{linkText}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Sliding Carousel Track */}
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
            {allTrips.map((trip) => {
              const duration = trip.facts?.duration || "12 days";
              const originalPrice = trip.default_price || 5698;
              const discount = trip.discount || 388;
              const finalPrice = discount > 0 ? originalPrice - discount : originalPrice;
              const img = getImageUrl(trip.featured_image || "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80");

              return (
                <div
                  key={trip.id}
                  className="px-3 shrink-0"
                  style={{ width: `${100 / itemsPerView}%` }}
                >
                  <Link
                    href={`/trips/${trip.slug}`}
                    className="bg-white rounded-xl border border-[#E5EEF5] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group h-full cursor-pointer block"
                  >
                    {/* Image Top */}
                    <div className="relative w-full h-[228px] overflow-hidden bg-gray-100">
                      <Image
                        src={img}
                        alt={trip.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggle(trip.id);
                        }}
                        aria-label={hydrated && has(trip.id) ? "Remove from favorites" : "Add to favorites"}
                        className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors z-10 ${
                          hydrated && has(trip.id)
                            ? "bg-red-500 text-white hover:bg-red-600"
                            : "bg-white/90 hover:bg-white text-gray-700 hover:text-red-500"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${hydrated && has(trip.id) ? "fill-white" : ""}`} />
                      </button>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-poppins font-semibold text-xl text-[#173B50] group-hover:text-[#136CA7] transition-colors capitalize line-clamp-1">
                          {trip.title}
                        </h3>

                        {/* Metadata tags */}
                        <div className="flex items-center gap-5 text-xs text-[#404040] font-poppins font-medium pt-1">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#136CA7]" />
                            <span>Nepal</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#32A85A]" />
                            <span>{duration}</span>
                          </div>
                        </div>

                        <p className="text-xs font-poppins font-medium text-[#404040]">
                          Level · {trip.facts?.difficulty || "Moderate"} · <span className="text-[#FFB800]">★</span> 4.9
                        </p>
                      </div>

                      {/* Pricing row */}
                      <div className="pt-2 border-t border-gray-100 flex items-baseline gap-2.5 font-poppins">
                        {discount > 0 && (
                          <span className="text-sm font-medium text-[#5B6F7B] line-through">
                            USD {originalPrice.toLocaleString()}
                          </span>
                        )}
                        <span className="text-lg font-bold text-[#173B50]">
                          USD {finalPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Carousel Pagination Indicator Dots */}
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
      </div>
    </section>
  );
}
