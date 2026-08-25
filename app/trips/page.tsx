import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllTripsData } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";
import { Compass, MapPin, Calendar, ArrowRight, Mountain, SlidersHorizontal, Search } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface TripsPageProps {
  searchParams: Promise<{
    search?: string;
    type?: string;
    destination?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "All Treks & Expeditions | Universe Himalayan Treks",
    description: "Explore all trekking routes, mountain expeditions, and peak climbing adventures in Nepal.",
  };
}

export default async function TripsPage({ searchParams }: TripsPageProps) {
  const params = await searchParams;
  const { trips, destinations } = await getAllTripsData(params);

  const activeCategory = params.type || "all";
  const searchQuery = params.search || "";
  const activeDest = params.destination || "";

  return (
    <div className="bg-[#F2FAFF] font-saira text-[#172B3A] antialiased min-h-screen">
      {/* Hero Header */}
      <section className="relative w-full h-[280px] sm:h-[340px] flex items-center justify-center overflow-hidden bg-[#073B63]">
        <Image
          src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=90"
          alt="Himalayan Treks"
          fill
          priority
          className="object-cover opacity-35"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white space-y-3 z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Compass className="w-3.5 h-3.5" />
            <span>Discover The Himalayas</span>
          </div>
          <h1 className="font-clash font-bold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            All Treks & Expeditions
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto font-normal">
            Handcrafted Himalayan itineraries led by certified local guides.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Search & Filter Bar */}
        <div className="bg-white border border-[#E1EFF9] rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          <form method="GET" action="/trips" className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                placeholder="Search by trip name or keyword..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-medium focus:outline-hidden focus:border-[#136CA7] focus:bg-white transition-all"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                name="destination"
                defaultValue={activeDest}
                className="w-full sm:w-48 px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-medium focus:outline-hidden focus:border-[#136CA7] focus:bg-white transition-all text-gray-700"
              >
                <option value="">All Destinations</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="px-6 py-2.5 bg-[#136CA7] hover:bg-[#073B63] text-white font-semibold text-sm rounded-xl transition-colors shadow-xs shrink-0"
              >
                Search
              </button>
            </div>
          </form>

          {/* Quick Destination Tags */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
            <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" /> Regions:
            </span>
            <Link
              href="/trips"
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                !activeDest
                  ? "bg-[#32A85A] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              All
            </Link>
            {destinations.map((d) => (
              <Link
                key={d.id}
                href={`/trips?destination=${d.slug}`}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  activeDest === d.slug
                    ? "bg-[#32A85A] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {d.name}
              </Link>
            ))}
          </div>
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
              const bgImg = getImageUrl(
                trip.featured_image ||
                  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
              );

              return (
                <div
                  key={trip.id}
                  className="bg-white rounded-2xl border border-[#E5EEF5] shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group h-full"
                >
                  {/* Image & Ribbon */}
                  <div className="relative w-full h-[230px] overflow-hidden bg-gray-100">
                    <Image
                      src={bgImg}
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
                      <Link href={`/trips/${trip.slug}`}>
                        <h3 className="font-saira font-bold text-xl text-[#173B50] group-hover:text-[#136CA7] transition-colors leading-snug">
                          {trip.title}
                        </h3>
                      </Link>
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
            <h3 className="text-xl font-bold text-gray-800">No trips found</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              We couldn’t find any trips matching your search criteria. Try clearing filters or exploring all trips.
            </p>
            <Link
              href="/trips"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#32A85A] text-white font-semibold text-sm hover:bg-[#288849] transition-colors"
            >
              Reset Filters
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
