import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllDestinationsData } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";
import { MapPin, ArrowRight, Mountain } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Destinations & Himalayan Regions | Universe Himalayan Treks",
    description: "Explore Nepal's most iconic trekking regions including Everest, Annapurna, Manaslu, and Langtang.",
  };
}

export default async function DestinationsPage() {
  const { destinations } = await getAllDestinationsData();

  return (
    <div className="bg-[#F2FAFF] font-saira text-[#172B3A] antialiased min-h-screen">
      {/* Hero Header */}
      <section className="relative w-full h-[280px] sm:h-[340px] flex items-center justify-center overflow-hidden bg-[#073B63]">
        <Image
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=90"
          alt="Himalayan Destinations"
          fill
          priority
          className="object-cover opacity-35"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white space-y-3 z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <MapPin className="w-3.5 h-3.5" />
            <span>Regions Of Nepal</span>
          </div>
          <h1 className="font-clash font-bold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Explore Himalayan Destinations
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto font-normal">
            Discover legendary trekking regions across Nepal, from the Everest massif to remote wilderness circuits.
          </p>
        </div>
      </section>

      {/* Destinations Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
                  <Image
                    src={bgImg}
                    alt={dest.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Gradient Overlay */}
                  <div
                    className="absolute inset-0 z-10"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(3, 25, 43, 0.1) 0%, rgba(3, 25, 43, 0.6) 45%, rgba(3, 25, 43, 0.95) 100%)",
                    }}
                  />

                  {/* Content on Image */}
                  <div className="relative z-20 p-6 sm:p-8 space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-emerald-300 uppercase tracking-wider">
                      <MapPin className="w-3 h-3" />
                      <span>{dest.trips_count || "Explore"} Treks</span>
                    </div>

                    <h2 className="font-clash font-bold text-2xl sm:text-3xl text-white">
                      {dest.name}
                    </h2>

                    <p className="text-xs sm:text-sm text-white/80 line-clamp-2 max-w-lg">
                      {dest.description ||
                        "Home to world-famous trails, sweeping mountain vistas, and deep cultural heritage."}
                    </p>

                    <div className="pt-2">
                      <Link
                        href={`/destinations/${dest.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md group-hover:gap-3"
                      >
                        <span>View Region Treks</span>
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
            <h3 className="text-xl font-bold text-gray-800">No destinations found</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Please check back soon as we update our Himalayan destination listings.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
