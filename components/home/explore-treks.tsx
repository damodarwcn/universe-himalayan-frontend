"use client";

import Link from "next/link";
import Image from "next/image";
import { TripItem, SiteSettings } from "@/lib/server-api";
import { Heart, ArrowRight } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { useWishlistContext } from "@/lib/wishlist-context";

interface ExploreTreksProps {
  trips: TripItem[];
  settings?: SiteSettings;
}

export function ExploreTreks({ trips, settings }: ExploreTreksProps) {
  const { toggle, has, hydrated } = useWishlistContext();

  const tag = settings?.homepage_explore_treks_tag || "Signature adventures";
  const title = settings?.homepage_explore_treks_title || "Explore Nepal’s Treks";
  const linkText = settings?.homepage_explore_treks_link_text || "View all treks";
  const linkUrl = settings?.homepage_explore_treks_link_url || "/trips";

  let displayTrips = trips;
  if (settings?.homepage_explore_treks_ids) {
    try {
      const ids: number[] = JSON.parse(settings.homepage_explore_treks_ids);
      if (Array.isArray(ids) && ids.length > 0) {
        const customTrips = ids.map((id) => trips.find((t) => t.id === id)).filter(Boolean) as TripItem[];
        if (customTrips.length > 0) {
          displayTrips = customTrips;
        }
      }
    } catch {}
  }
  displayTrips = displayTrips.slice(0, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-poppins font-semibold text-xs uppercase tracking-[1.6px] text-[#32A85A]">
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

      {/* 4 Cards Grid */}
      {displayTrips.length === 0 ? (
        <div className="text-center py-12 bg-white/60 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 font-poppins text-sm">No featured treks found at the moment.</p>
        </div>
      ) : (
        <div data-animate="card-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayTrips.map((trip) => {
            const duration = trip.facts?.duration;
            const difficulty = trip.facts?.difficulty;
            const defaultPrice = Number(trip.default_price) || 0;
            const discount = Number(trip.discount) || 0;
            const price = discount > 0 ? defaultPrice - discount : defaultPrice;
            const bgImg = getImageUrl(trip.featured_image || "");

            // Build metadata line
            const metaParts: string[] = [];
            if (duration) metaParts.push(duration);
            if (difficulty) metaParts.push(difficulty);

            return (
              <Link
                key={trip.id}
                href={`/trips/${trip.slug}`}
                className="group relative block h-[390px] rounded-[18px] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer bg-gray-900"
              >
                {/* Background Image */}
                {bgImg ? (
                  <Image
                    src={bgImg}
                    alt={trip.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#073B63] to-[#136CA7]" />
                )}

                {/* Wishlist Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggle(trip.id);
                  }}
                  aria-label={hydrated && has(trip.id) ? "Remove from favorites" : "Add to favorites"}
                  className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center shadow-md z-10 transition-colors ${
                    hydrated && has(trip.id)
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-white/90 hover:bg-white text-gray-700 hover:text-red-500"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${hydrated && has(trip.id) ? "fill-white" : ""}`} />
                </button>

                {/* Bottom Gradient Overlay */}
                <div
                  className="absolute inset-0 flex flex-col justify-end p-5 z-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(3, 25, 43, 0) 0%, rgba(3, 25, 43, 0.45) 50%, rgba(3, 25, 43, 0.94) 100%)",
                  }}
                >
                  <div className="space-y-1.5">
                    <h3 className="font-clash font-semibold text-xl sm:text-[22px] text-white leading-snug group-hover:text-emerald-300 transition-colors line-clamp-2">
                      {trip.title}
                    </h3>
                    {metaParts.length > 0 && (
                      <p className="font-poppins font-medium text-[13px] text-white/80">
                        {metaParts.join(" · ")}
                      </p>
                    )}
                    {price > 0 && (
                      <p className="font-poppins font-bold text-base text-white pt-1">
                        From US$ {price.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
