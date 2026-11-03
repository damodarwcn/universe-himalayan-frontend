import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllTripsData, getActivityBySlug, getSiteSettings } from "@/lib/server-api";
import { buildSeo } from "@/lib/seo";
import { TripsPageClient } from "@/components/trips/trips-page-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ActivityTripsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ActivityTripsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { activity } = await getActivityBySlug(slug);
  const name = activity?.name || slug;
  const settings = await getSiteSettings();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  return buildSeo(settings, {
    title: activity?.seo_title || `${name} in Nepal | ${siteName}`,
    description:
      activity?.seo_description ||
      `Explore all ${name.toLowerCase()} adventures and trips in the Himalayas.`,
    keywords: activity?.seo_keywords,
    path: `/trips/activity/${slug}`,
    kind: "page",
    image: activity?.seo_og_image || activity?.image,
  });
}

export default async function ActivityTripsPage({
  params,
}: ActivityTripsPageProps) {
  const { slug } = await params;
  const { activity } = await getActivityBySlug(slug);
  const { trips } = await getAllTripsData({ activity: slug });

  const activityName = activity?.name || slug;

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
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
          <span className="font-semibold text-[#173B50]">{activityName}</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          {activityName} Trips
        </h1>
      </section>

      <TripsPageClient initialTrips={trips} />
    </div>
  );
}
