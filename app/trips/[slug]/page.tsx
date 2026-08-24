import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTripBySlug, TripDetail } from "@/lib/server-api";
import { TripGallery } from "@/components/trip/trip-gallery";
import { TripBreadcrumb, TripTitleSection } from "@/components/trip/trip-header";
import { TripDetailContent } from "@/components/trip/trip-detail-content";
import { TripSimilarTrips } from "@/components/trip/trip-similar-trips";
import { TripStickyNav } from "@/components/trip/trip-sticky-nav";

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

  if (!trip) {
    notFound();
  }

  const activeTrip: TripDetail = {
    ...trip,
    default_price: Number(trip.default_price) || 0,
    discount: Number(trip.discount) || 0,
    servicesInclude: trip.servicesInclude || trip.services_include,
    servicesExclude: trip.servicesExclude || trip.services_exclude,
    similarTrips: trip.similarTrips || trip.similar_trips,
    teamMembers: trip.teamMembers || trip.team_members,
  };

  return (
    <>
      {/* Sticky Dynamic Trip Sections Navigation Bar (Appears on Scroll) */}
      <TripStickyNav trip={activeTrip} />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Top: Breadcrumb Only */}
      <TripBreadcrumb trip={activeTrip} />

      {/* Top: Interactive Media Gallery with Lightbox */}
      <TripGallery
        images={activeTrip.images}
        featuredImage={activeTrip.featured_image}
        title={activeTrip.title}
      />

      {/* Below Gallery Images: Trip Title, Badges & Quick Highlights */}
      <TripTitleSection trip={activeTrip} />

      {/* 2-Column Responsive Layout: Left Main Column & Right Sticky Sidebar */}
      <TripDetailContent trip={activeTrip} settings={settings} />

      {/* Bottom Full-Width Section: Similar Trips (only if populated) */}
      <TripSimilarTrips similarTrips={activeTrip.similarTrips} />
    </main>
    </>
  );
}
