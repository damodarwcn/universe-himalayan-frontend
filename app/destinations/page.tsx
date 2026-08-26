import { Metadata } from "next";
import Image from "next/image";
import { getAllDestinationsData } from "@/lib/server-api";
import { DestinationsPageClient } from "@/components/destinations/destinations-page-client";
import { MapPin } from "lucide-react";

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
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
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
      <DestinationsPageClient initialDestinations={destinations} />
    </div>
  );
}
