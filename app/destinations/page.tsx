import { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllDestinationsData } from "@/lib/server-api";
import { DestinationsPageClient } from "@/components/destinations/destinations-page-client";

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
      {/* Page header: breadcrumb (left) + heading only (matches About page) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-[#5D7180] mb-3"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#0F5A8F] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="font-semibold text-[#173B50]">Destinations</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Explore Himalayan Destinations
        </h1>
      </section>

      {/* Destinations Grid */}
      <DestinationsPageClient initialDestinations={destinations} />
    </div>
  );
}
