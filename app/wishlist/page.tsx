"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useWishlistContext } from "@/lib/wishlist-context";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { Heart, Trash2, MapPin, Clock, Mountain, ArrowRight } from "lucide-react";

interface TripFactItem {
  duration?: string;
  difficulty?: string;
  trip_mode?: string;
}

interface TripItem {
  id: number;
  title: string;
  slug: string;
  trip_code?: string;
  default_price: number;
  discount: number;
  ribbon_text?: string;
  short_description?: string;
  featured_image?: string;
  destination?: { id: number; name: string; slug: string };
  facts?: TripFactItem;
}

export default function WishlistPage() {
  const { ids, toggle, hydrated } = useWishlistContext();
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch trip details for saved IDs
  useEffect(() => {
    if (!hydrated) return;

    if (ids.length === 0) {
      setTrips([]);
      setLoading(false);
      return;
    }

    const fetchTrips = async () => {
      setLoading(true);
      try {
        const results = await Promise.all(
          ids.map((id) =>
            api.get<Record<string, unknown>>(`/admin/trips/${id}`).then((r) => r.data as unknown as TripItem).catch(() => null)
          )
        );
        setTrips(results.filter(Boolean) as TripItem[]);
      } catch {
        setTrips([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [ids, hydrated]);

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="bg-[#F2FAFF] font-saira text-[#172B3A] antialiased selection:bg-[#32A85A] selection:text-white">
      <main className="w-full">
        {/* Hero Banner */}
        <section className="relative w-full bg-gradient-to-r from-[#024C79] via-[#136CA7] to-[#0E8C6C] overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#9DE2B0]/30 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Heart className="w-4 h-4 text-red-400 fill-red-400" />
              <span className="font-saira font-semibold text-xs uppercase tracking-widest text-white/90">
                Your Saved Trips
              </span>
            </div>
            <h1 className="font-clash font-bold text-4xl sm:text-5xl lg:text-6xl text-white mb-4 tracking-tight">
              Wishlist
            </h1>
            <p className="font-saira text-lg text-white/80 max-w-xl mx-auto">
              Trips you&apos;ve bookmarked for your next Himalayan adventure.
            </p>
          </div>
        </section>

        {/* Wishlist Content */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
            </div>
          ) : trips.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-50 flex items-center justify-center">
                <Heart className="w-10 h-10 text-red-300" />
              </div>
              <h2 className="font-clash font-bold text-2xl sm:text-3xl text-[#172B3A] mb-3">
                Your wishlist is empty
              </h2>
              <p className="font-saira text-gray-500 max-w-md mx-auto mb-8">
                Start exploring our treks and click the heart icon to save your favorite adventures here.
              </p>
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#32A85A] hover:bg-[#2c9650] text-white font-saira font-bold text-sm shadow-lg hover:shadow-xl transition-all"
              >
                Explore Trips
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="font-clash font-bold text-2xl sm:text-3xl text-[#172B3A]">
                    Saved Trips
                  </h2>
                  <p className="font-saira text-gray-500 mt-1">
                    {trips.length} {trips.length === 1 ? "trip" : "trips"} in your wishlist
                  </p>
                </div>
                <Link
                  href="/trips"
                  className="inline-flex items-center gap-1.5 font-saira font-semibold text-sm text-[#32A85A] hover:text-[#288849] transition-colors group"
                >
                  <span>Explore more</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Trip Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {trips.map((trip) => {
                  const duration = trip.facts?.duration || "—";
                  const difficulty = trip.facts?.difficulty || "—";
                  const price =
                    trip.discount > 0
                      ? trip.default_price - trip.discount
                      : trip.default_price;
                  const bgImg = getImageUrl(
                    trip.featured_image ||
                      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
                  );

                  return (
                    <div
                      key={trip.id}
                      className="group relative h-[390px] rounded-[18px] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5"
                    >
                      {/* Background Image */}
                      <Image
                        src={bgImg}
                        alt={trip.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />

                      {/* Remove from Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggle(trip.id);
                        }}
                        aria-label="Remove from wishlist"
                        className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-red-500/90 hover:bg-red-600 text-white flex items-center justify-center shadow-md z-10 transition-colors"
                      >
                        <Heart className="w-4 h-4 fill-white" />
                      </button>

                      {/* Ribbon */}
                      {trip.ribbon_text && (
                        <div className="absolute top-3.5 left-3.5 z-10">
                          <span className="inline-block px-3 py-1 rounded-full bg-[#FFB800] text-[#172B3A] font-saira font-bold text-[10px] uppercase tracking-wider shadow-md">
                            {trip.ribbon_text}
                          </span>
                        </div>
                      )}

                      {/* Bottom Gradient Overlay */}
                      <div
                        className="absolute inset-0 flex flex-col justify-end p-5 z-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(3, 25, 43, 0) 0%, rgba(3, 25, 43, 0.45) 50%, rgba(3, 25, 43, 0.94) 100%)",
                        }}
                      >
                        <Link
                          href={`/trips/${trip.slug}`}
                          className="space-y-1.5 group-hover:underline"
                        >
                          {/* Destination tag */}
                          {trip.destination && (
                            <div className="flex items-center gap-1 mb-1">
                              <MapPin className="w-3 h-3 text-[#9DE2B0]" />
                              <span className="font-saira text-[11px] text-[#9DE2B0] font-medium uppercase tracking-wide">
                                {trip.destination.name}
                              </span>
                            </div>
                          )}
                          <h3 className="font-clash font-semibold text-xl sm:text-[22px] text-white leading-snug">
                            {trip.title}
                          </h3>
                          <div className="flex items-center gap-3 font-saira text-[13px] text-white/80">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {duration}
                            </span>
                            <span className="flex items-center gap-1">
                              <Mountain className="w-3 h-3" />
                              {difficulty}
                            </span>
                          </div>
                          <p className="font-saira font-bold text-base text-white pt-1">
                            From US$ {price.toLocaleString()}
                          </p>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
