import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllTripsData, getDestinationBySlug } from "@/lib/server-api";
import { buildBreadcrumbSchema, buildSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { TripsPageClient } from "@/components/trips/trips-page-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface DestinationTripsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DestinationTripsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { destination, settings } = await getDestinationBySlug(slug);
  const name = destination?.name || slug;
  const siteName = settings.site_name || "Universe Himalayan Treks";
  return buildSeo(settings, {
    title: `${name} Trips & Treks | ${siteName}`,
    description:
      destination?.seo_description ||
      `Explore all trips and treks in ${name}. Find your next adventure in the ${name} region.`,
    keywords: destination?.seo_keywords,
    path: `/trips/destination/${slug}`,
    kind: "page",
    image: destination?.seo_og_image || destination?.image,
  });
}

export default async function DestinationTripsPage({
  params,
}: DestinationTripsPageProps) {
  const { slug } = await params;
  const { destination } = await getDestinationBySlug(slug);
  const { trips } = await getAllTripsData({ destination: slug });

  const destName = destination?.name || slug;
  const { settings } = await getDestinationBySlug(slug);
  const breadcrumb = buildBreadcrumbSchema(settings, [
    { name: "Home", path: "/" },
    { name: "Trips", path: "/trips" },
    { name: destName, path: `/trips/destination/${slug}` },
  ]);

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      <JsonLd data={breadcrumb} />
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
          <span className="font-semibold text-[#173B50]">{destName}</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Trips in {destName}
        </h1>
      </section>

      {/* Main Content Area */}
      <TripsPageClient initialTrips={trips} />
    </div>
  );
}
