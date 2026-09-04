import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import {
  getAllTripsData,
  getActiveCurrencies,
  getSiteSettings,
  getTripBySlug,
} from "@/lib/server-api";
import { BookingForm } from "@/components/pages/booking-form";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface BookingPageProps {
  searchParams: Promise<{
    trip?: string;
    date?: string;
    travelers?: string;
    addons?: string;
  }>;
}

export const metadata: Metadata = {
  title: "Book Your Adventure | Universe Himalayan Treks",
  description:
    "Book your Himalayan trek, tour or expedition with Universe Himalayan Treks. Fill in your travel details and get a confirmation within 24 hours.",
};

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const params = await searchParams;

  const [tripRes, tripsData, currencies, settings] = await Promise.all([
    params.trip ? getTripBySlug(params.trip) : Promise.resolve({ trip: null }),
    getAllTripsData(),
    getActiveCurrencies(),
    getSiteSettings(),
  ]);

  const validTravelers =
    params.travelers && !Number.isNaN(Number(params.travelers))
      ? Math.min(Math.max(Number(params.travelers), 1), 20)
      : 1;

  // When arriving from a specific trip's Book Now, the trip is locked (read-only)
  const tripLocked = Boolean(params.trip) && Boolean(tripRes.trip);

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
          {tripRes.trip && (
            <>
              <Link
                href="/trips"
                className="hover:text-[#0F5A8F] transition-colors"
              >
                Trips
              </Link>
              <span className="text-gray-300">/</span>
              <Link
                href={`/trips/${tripRes.trip.slug}`}
                className="max-w-[180px] truncate hover:text-[#0F5A8F] transition-colors"
              >
                {tripRes.trip.title}
              </Link>
              <span className="text-gray-300">/</span>
            </>
          )}
          <span className="font-semibold text-[#173B50]">Booking</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Book Your Adventure
        </h1>
      </section>

      <BookingForm
        initialTrip={tripRes.trip}
        tripLocked={tripLocked}
        trips={tripsData.trips}
        currencies={currencies}
        settings={settings}
        query={{
          date: params.date,
          travelers: params.travelers ? String(validTravelers) : undefined,
          addons: params.addons,
        }}
      />
    </div>
  );
}
