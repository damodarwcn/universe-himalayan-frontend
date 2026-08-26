import { Metadata } from "next";
import Image from "next/image";
import { getAllTripsData } from "@/lib/server-api";
import { TripsPageClient } from "@/components/trips/trips-page-client";
import { Compass } from "lucide-react";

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

  const searchQuery = params.search || "";
  const activeDest = params.destination || "";

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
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
      <TripsPageClient
        initialTrips={trips}
        initialDestinations={destinations}
        searchQuery={searchQuery}
        activeDest={activeDest}
      />
    </div>
  );
}
