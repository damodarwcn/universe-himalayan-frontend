import { Metadata } from "next";
import { getTripBySlug } from "@/lib/server-api";
import { TripDetailClient } from "@/components/trip/trip-detail-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface TripPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: TripPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { trip, settings } = await getTripBySlug(slug);

  const title = trip?.seo_title || trip?.title || `${slug.replace(/-/g, " ").toUpperCase()} - Trekking in Nepal`;
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const desc = trip?.seo_description || trip?.short_description || `Join ${title} with Universe Himalayan Treks.`;

  return {
    title: `${title} | ${siteName}`,
    description: desc,
    openGraph: {
      title: `${title} | ${siteName}`,
      description: desc,
      images: trip?.seo_og_image ? [{ url: trip.seo_og_image }] : trip?.featured_image ? [{ url: trip.featured_image }] : [],
    },
  };
}

export default async function SpecificTripPage({ params }: TripPageProps) {
  const { slug } = await params;
  const { trip, settings } = await getTripBySlug(slug);

  return <TripDetailClient initialTrip={trip} initialSettings={settings} slug={slug} />;
}
