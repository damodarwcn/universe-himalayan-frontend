import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllTripsData, getSiteSettings } from "@/lib/server-api";
import { buildSeo } from "@/lib/seo";
import { TripsPageClient } from "@/components/trips/trips-page-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const TYPE_LABELS: Record<string, string> = {
  treks: "Treks",
  tours: "Tours",
  expeditions: "Expeditions",
  climbing: "Climbing",
  hiking: "Hiking",
  adventure: "Adventure Sports",
};

interface TypeTripsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TypeTripsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const label = TYPE_LABELS[slug] || slug;
  const settings = await getSiteSettings();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  return buildSeo(settings, {
    title: `${label} in Nepal | ${siteName}`,
    description: `Explore all ${label.toLowerCase()} and adventures in the Himalayas.`,
    path: `/trips/type/${slug}`,
  });
}

export default async function TypeTripsPage({ params }: TypeTripsPageProps) {
  const { slug } = await params;
  const label = TYPE_LABELS[slug] || slug;
  const { trips } = await getAllTripsData({ type: slug });

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header */}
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
          <Link href="/trips" className="hover:text-[#0F5A8F] transition-colors">
            Trips
          </Link>
          <span className="text-gray-300">/</span>
          <span className="font-semibold text-[#173B50]">{label}</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          {label} in Nepal
        </h1>
      </section>

      {/* Main Content Area */}
      <TripsPageClient initialTrips={trips} />
    </div>
  );
}
