"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DestinationItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { MapPin, ArrowRight, Mountain } from "lucide-react";

interface DestinationsPageClientProps {
  initialDestinations: DestinationItem[];
}

export function DestinationsPageClient({ initialDestinations }: DestinationsPageClientProps) {
  const [destinations, setDestinations] = useState<DestinationItem[]>(initialDestinations);

  useEffect(() => {
    if (!initialDestinations || initialDestinations.length === 0) {
      api.get<DestinationItem[]>("/destinations/active").then((res) => {
        if (res && Array.isArray(res.data) && res.data.length > 0) {
          setDestinations(res.data);
        }
      }).catch((err) => console.error("Client fetch error destinations:", err));
    }
  }, [initialDestinations]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
      {destinations.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
          {destinations.map((dest) => {
            const bgImg = getImageUrl(
              dest.image ||
                "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
            );

            return (
              <div
                key={dest.id}
                className="group relative h-[360px] sm:h-[420px] rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 border border-[#E1EFF9] flex flex-col justify-end"
              >
                {/* Background Image */}
                <Image
                  src={bgImg}
                  alt={dest.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#021828]/95 via-[#021828]/45 to-transparent z-10" />

                {/* Card Content */}
                <div className="relative z-20 p-6 sm:p-8 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#32A85A]/90 text-white text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                      <Mountain className="w-3 h-3" />
                      <span>Nepal</span>
                    </span>
                    {dest.trips_count !== undefined && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-xs">
                        {dest.trips_count} {dest.trips_count === 1 ? "Trek" : "Treks"}
                      </span>
                    )}
                  </div>

                  <h2 className="font-clash font-bold text-2xl sm:text-3xl text-white">
                    {dest.name}
                  </h2>

                  {dest.description && (
                    <p className="text-sm text-white/85 line-clamp-2 leading-relaxed font-normal">
                      {dest.description.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ").trim()}
                    </p>
                  )}

                  <div className="pt-2">
                    <Link
                      href={`/destinations/${dest.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-gray-100 text-[#073B63] font-poppins font-bold text-xs uppercase tracking-wider transition-colors shadow-md group-hover:translate-x-1 duration-200"
                    >
                      <span>Explore Trips</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-24 space-y-4">
          <p className="text-lg text-gray-500 font-medium">Loading Himalayan destinations...</p>
        </div>
      )}
    </main>
  );
}
