"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { TripItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { MapPin, Calendar, ArrowRight, Mountain, Search, X } from "lucide-react";

interface TripsPageClientProps {
  initialTrips: TripItem[];
  searchQuery?: string;
}

export function TripsPageClient({ initialTrips, searchQuery }: TripsPageClientProps) {
  const [trips, setTrips] = useState<TripItem[]>(initialTrips);

  useEffect(() => {
    const filterByQuery = (list: TripItem[]): TripItem[] => {
      const q = searchQuery?.trim().toLowerCase();
      if (!q) return list;
      return list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.short_description?.toLowerCase().includes(q) ||
          t.destination?.name.toLowerCase().includes(q)
      );
    };

    // If SSR data is missing due to Vercel being blocked, fetch in browser
    if (!initialTrips || initialTrips.length === 0) {
      api
        .get<TripItem[]>("/trips/active")
        .then((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : (res.data as { data?: TripItem[] })?.data || [];
          if (list.length > 0) setTrips(filterByQuery(list));
        })
        .catch((err) => console.error("Client trips fetch error:", err));
    }
  }, [initialTrips, searchQuery]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
      {searchQuery && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 rounded-lg border border-[#DCEAF4] bg-white px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-[#173B50]">
            <Search className="w-4 h-4 text-[#136CA7]" />
            <span>
              <strong>{trips.length}</strong> result{trips.length === 1 ? "" : "s"} for{" "}
              <strong>&ldquo;{searchQuery}&rdquo;</strong>
            </span>
          </div>
          <Link
            href="/trips"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5D7180] hover:text-[#0F5A8F]"
          >
            <X className="w-3.5 h-3.5" />
            Clear search
          </Link>
        </div>
      )}

      {/* Trips Grid */}
      {trips.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {trips.map((trip) => {
            const duration = trip.facts?.duration || "14 Days";
            const difficulty = trip.facts?.difficulty || "Moderate";
            const price =
              trip.discount > 0
                ? trip.default_price - trip.discount
                : trip.default_price;
            const bgImg = getImageUrl(
              trip.featured_image ||
                "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
            );

            return (
              <Link
                key={trip.id}
                href={`/trips/${trip.slug}`}
                className="bg-white rounded-2xl border border-[#E5EEF5] shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group h-full cursor-pointer block"
              >
                {/* Image */}
                <div className="relative w-full h-[230px] overflow-hidden bg-gray-100">
                  <Image
                    src={bgImg}
                    alt={trip.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {trip.destination && (
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-xs text-white text-xs font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#9FEAFF]" />
                      {trip.destination.name}
                    </span>
                  )}
                </div>

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-poppins font-bold text-xl text-[#173B50] group-hover:text-[#136CA7] transition-colors leading-snug">
                      {trip.title}
                    </h3>
                    <p className="text-xs text-[#5D7180] line-clamp-2 leading-relaxed">
                      {trip.short_description ||
                        "Experience breathtaking Himalayan views and authentic mountain culture."}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-[#404040] font-medium pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#32A85A]" />
                        <span>{duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Mountain className="w-3.5 h-3.5 text-[#136CA7]" />
                        <span>{difficulty}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      {trip.discount > 0 && (
                        <span className="text-xs text-gray-400 line-through block">
                          USD {trip.default_price.toLocaleString()}
                        </span>
                      )}
                      <span className="text-lg font-bold text-[#173B50]">
                        USD {price.toLocaleString()}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#073B63] group-hover:bg-[#136CA7] text-white text-xs font-semibold transition-colors shadow-xs">
                      <span>View Trip</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4">
          <Mountain className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-xl font-bold text-gray-800">No trips found</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            We couldn&rsquo;t find any trips right now. Please check back soon or contact us for
            upcoming departures.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#32A85A] text-white font-semibold text-sm hover:bg-[#288849] transition-colors"
          >
            Contact Us
          </Link>
        </div>
      )}
    </main>
  );
}
