"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { DestinationItem, TripItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { MapPin, Calendar, Mountain, ArrowRight, ChevronRight, Compass, Loader2 } from "lucide-react";

interface DestinationDetailClientProps {
  initialDestination: (DestinationItem & { trips?: TripItem[] }) | null;
  slug: string;
}

export function DestinationDetailClient({ initialDestination, slug }: DestinationDetailClientProps) {
  const [destination, setDestination] = useState<(DestinationItem & { trips?: TripItem[] }) | null>(initialDestination);
  const [loading, setLoading] = useState<boolean>(!initialDestination);
  const [hasCheckedClient, setHasCheckedClient] = useState<boolean>(!!initialDestination);

  useEffect(() => {
    if (!initialDestination) {
      setLoading(true);
      api.get<DestinationItem & { trips?: TripItem[] }>(`/destinations/${slug}`).then((res) => {
        if (res && res.data) {
          setDestination(res.data);
        } else {
          setDestination(null);
        }
        setLoading(false);
        setHasCheckedClient(true);
      }).catch((err) => {
        console.error("Client destination fetch error:", err);
        setLoading(false);
        setHasCheckedClient(true);
      });
    }
  }, [initialDestination, slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#32A85A]" />
        <p className="text-sm font-saira text-gray-500 font-medium">Loading destination...</p>
      </div>
    );
  }

  if (!destination && hasCheckedClient) {
    notFound();
  }

  if (!destination) {
    return null;
  }

  const bgImg = getImageUrl(
    destination.image ||
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=90"
  );
  const trips = destination.trips || [];

  return (
    <div className="bg-[#F2FAFF] font-saira text-[#172B3A] antialiased min-h-screen">
      {/* Hero Header */}
      <section className="relative w-full h-[320px] sm:h-[400px] flex items-center justify-center overflow-hidden bg-[#073B63]">
        <Image
          src={bgImg}
          alt={destination.name}
          fill
          priority
          className="object-cover opacity-40"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white space-y-4 z-10">
          {/* Breadcrumb */}
          <div className="inline-flex items-center gap-1.5 text-xs text-white/80 font-medium">
            <Link href="/" className="hover:text-emerald-300 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/destinations" className="hover:text-emerald-300 transition-colors">
              Destinations
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-emerald-300">{destination.name}</span>
          </div>

          <h1 className="font-clash font-bold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight">
            {destination.name}
          </h1>

          {destination.description && (
            <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto font-normal leading-relaxed">
              {destination.description}
            </p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200/80 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#32A85A]/10 text-[#32A85A] text-xs font-semibold uppercase tracking-wider mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>Available Routes</span>
            </div>
            <h2 className="font-clash font-bold text-2xl sm:text-3xl text-[#172B3A]">
              Treks in {destination.name} ({trips.length})
            </h2>
          </div>

          <Link
            href={`/trips?destination=${destination.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#136CA7] hover:text-[#073B63] transition-colors"
          >
            <span>Filter all {destination.name} treks</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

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
              const tripImg = getImageUrl(
                trip.featured_image ||
                  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
              );

              return (
                <div
                  key={trip.id}
                  className="bg-white rounded-2xl border border-[#E5EEF5] shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group h-full"
                >
                  <div className="relative w-full h-[230px] overflow-hidden bg-gray-100">
                    <Image
                      src={tripImg}
                      alt={trip.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {trip.ribbon_text && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#32A85A] text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
                        {trip.ribbon_text}
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <Link href={`/trips/${trip.slug}`}>
                        <h3 className="font-saira font-bold text-xl text-[#173B50] group-hover:text-[#136CA7] transition-colors leading-snug">
                          {trip.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#5D7180] line-clamp-2 leading-relaxed">
                        {trip.short_description ||
                          "Experience breathtaking views and authentic mountain culture."}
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

                      <Link
                        href={`/trips/${trip.slug}`}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#073B63] hover:bg-[#136CA7] text-white text-xs font-semibold transition-colors shadow-xs"
                      >
                        <span>View Trip</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4">
            <Mountain className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="text-xl font-bold text-gray-800">
              No trips currently listed in {destination.name}
            </h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              We are curating exciting new routes for this region. Please check back soon or contact our travel experts for tailor-made itineraries.
            </p>
            <Link
              href="/trips"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#32A85A] text-white font-semibold text-sm hover:bg-[#288849] transition-colors"
            >
              Browse All Trips
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
