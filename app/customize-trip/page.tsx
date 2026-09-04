import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllTripsData, getSiteSettings, getTripBySlug } from "@/lib/server-api";
import { CustomizeTripForm } from "@/components/pages/customize-trip-form";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface CustomizeTripPageProps {
  searchParams: Promise<{ trip?: string }>;
}

export const metadata: Metadata = {
  title: "Customize Your Trip | Universe Himalayan Treks",
  description:
    "Plan a tailor-made Himalayan adventure. Tell us the trip you love, your preferred dates and how many are travelling — we'll craft the perfect itinerary.",
};

export default async function CustomizeTripPage({
  searchParams,
}: CustomizeTripPageProps) {
  const params = await searchParams;

  const [tripRes, tripsData, settings] = await Promise.all([
    params.trip ? getTripBySlug(params.trip) : Promise.resolve({ trip: null }),
    getAllTripsData(),
    getSiteSettings(),
  ]);

  const trips = tripsData.trips?.length ? tripsData.trips : [];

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
          <span className="font-semibold text-[#173B50]">Customize Trip</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Customize Your Trip
        </h1>
      </section>

      <CustomizeTripForm
        initialTrip={tripRes.trip}
        trips={trips}
        settings={settings}
      />
    </div>
  );
}
