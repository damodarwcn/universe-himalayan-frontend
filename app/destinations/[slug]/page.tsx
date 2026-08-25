import { Metadata } from "next";
import { getDestinationBySlug } from "@/lib/server-api";
import { DestinationDetailClient } from "@/components/destinations/destination-detail-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface DestinationSlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: DestinationSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { destination, settings } = await getDestinationBySlug(slug);

  const title = destination?.name || slug.replace(/-/g, " ").toUpperCase();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const desc = destination?.description || `Explore trekking packages and tours in ${title}, Nepal.`;

  return {
    title: `${title} | ${siteName}`,
    description: desc,
  };
}

export default async function DestinationSlugPage({ params }: DestinationSlugPageProps) {
  const { slug } = await params;
  const { destination } = await getDestinationBySlug(slug);

  return <DestinationDetailClient initialDestination={destination} slug={slug} />;
}
