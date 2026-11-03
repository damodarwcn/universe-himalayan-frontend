import { Metadata } from "next";
import { getTripBySlug } from "@/lib/server-api";
import { TripDetailClient } from "@/components/trip/trip-detail-client";
import { buildBreadcrumbSchema, buildProductSchema, buildSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface TripPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: TripPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { trip, settings } = await getTripBySlug(slug);

  const siteName = settings.site_name || "Universe Himalayan Treks";
  const title = trip?.seo_title || trip?.title || `${slug.replace(/-/g, " ").toUpperCase()} - Trekking in Nepal`;
  const desc =
    trip?.seo_description ||
    trip?.short_description ||
    `Join ${title} with Universe Himalayan Treks.`;

  return buildSeo(settings, {
    title: `${title} | ${siteName}`,
    description: desc,
    keywords: trip?.seo_keywords,
    path: `/trips/${slug}`,
    kind: "trip",
    image: trip?.seo_og_image || trip?.featured_image,
    imageAlt: trip?.title,
    type: "product",
  });
}

export default async function SpecificTripPage({ params }: TripPageProps) {
  const { slug } = await params;
  const { trip, settings } = await getTripBySlug(slug);

  const productSchema = trip
    ? buildProductSchema(settings, {
        id: trip.id,
        name: trip.title,
        slug: trip.slug,
        description: trip.short_description || trip.trip_overview,
        image: trip.seo_og_image || trip.featured_image || trip.images?.[0]?.image_path,
        price: trip.default_price,
        discountedPrice: trip.discount ? trip.default_price - trip.discount : null,
        tripCode: trip.trip_code,
        rating: trip.testimonials?.length
          ? trip.testimonials.reduce((sum, t) => sum + (t.rating || 0), 0) /
            trip.testimonials.length
          : null,
        reviewsCount: trip.testimonials?.length || 0,
        activityNames: (trip.activity_preferences || []).map((a) => a.name),
        destinationName: trip.destination?.name,
      })
    : null;

  const breadcrumb = buildBreadcrumbSchema(settings, [
    { name: "Home", path: "/" },
    { name: "Trips", path: "/trips" },
    ...(trip?.destination
      ? [{ name: trip.destination.name, path: `/trips/destination/${trip.destination.slug}` }]
      : []),
    { name: trip?.title || slug, path: `/trips/${slug}` },
  ]);

  return (
    <>
      <JsonLd data={[productSchema, breadcrumb]} />
      <TripDetailClient initialTrip={trip} initialSettings={settings} slug={slug} />
    </>
  );
}
