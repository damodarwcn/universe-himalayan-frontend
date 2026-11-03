import { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllTripsData, getSiteSettings } from "@/lib/server-api";
import { buildSeo } from "@/lib/seo";
import { TripsPageClient } from "@/components/trips/trips-page-client";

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
  const settings = await getSiteSettings();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  return buildSeo(settings, {
    title: `All Treks & Expeditions | ${siteName}`,
    description:
      "Explore all trekking routes, mountain expeditions, and peak climbing adventures in Nepal.",
    path: "/trips",
  });
}

export default async function TripsPage({ searchParams }: TripsPageProps) {
  const params = await searchParams;
  const { trips } = await getAllTripsData(params);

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
          <span className="font-semibold text-[#173B50]">Trips</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          {params.search ? (
            <>Search results for &ldquo;{params.search}&rdquo;</>
          ) : (
            <>All Treks &amp; Expeditions</>
          )}
        </h1>
      </section>

      {/* Main Content Area */}
      <TripsPageClient initialTrips={trips} searchQuery={params.search} />
    </div>
  );
}
