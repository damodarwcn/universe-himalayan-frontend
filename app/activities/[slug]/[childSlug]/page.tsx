import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import { getActivityBySlug, getActivityPageData, getTripBySlug } from "@/lib/server-api";
import { ActivityDetailClient } from "@/components/activities/activity-detail-client";
import { buildBreadcrumbSchema, buildSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface NestedActivityPageProps {
  params: Promise<{ slug: string; childSlug: string }>;
}

export async function generateMetadata({ params }: NestedActivityPageProps): Promise<Metadata> {
  const { slug, childSlug } = await params;
  const { activity, settings } = await getActivityPageData(childSlug);

  if (activity) {
    const title = activity?.seo_title || activity?.name || childSlug.replace(/-/g, " ").toUpperCase();
    const siteName = settings.site_name || "Universe Himalayan Treks";
    return buildSeo(settings, {
      title: `${title} | ${siteName}`,
      description:
        activity?.seo_description ||
        activity?.description?.replace(/<[^>]*>/g, " ").slice(0, 200) ||
        `Explore ${title} trips and packages in Nepal.`,
      keywords: activity?.seo_keywords,
      path: `/activities/${slug}/${childSlug}`,
      kind: "page",
      image: activity?.seo_og_image || activity?.image,
    });
  }

  // If childSlug is a trip
  const { trip } = await getTripBySlug(childSlug);
  if (trip) {
    return {
      title: trip.seo_title || `${trip.title} | Universe Himalayan Treks`,
      description: trip.seo_description || trip.short_description || undefined,
    };
  }

  return { title: "Activities | Universe Himalayan Treks" };
}

export default async function NestedActivityPage({ params }: NestedActivityPageProps) {
  const { slug, childSlug } = await params;

  // 1. If childSlug itself matches an activity, show that activity
  const { activity, settings } = await getActivityPageData(childSlug);
  if (activity) {
    const breadcrumb = buildBreadcrumbSchema(settings, [
      { name: "Home", path: "/" },
      { name: "Activities", path: "/activities" },
      { name: activity.name || childSlug, path: `/activities/${slug}/${childSlug}` },
    ]);
    return (
      <>
        <JsonLd data={breadcrumb} />
        <ActivityDetailClient initialActivity={activity} slug={childSlug} />
      </>
    );
  }

  // 2. If childSlug matches a trip, redirect to the trip detail page
  const { trip } = await getTripBySlug(childSlug);
  if (trip) {
    redirect(`/trips/${childSlug}`);
  }

  // 3. If parent slug matches an activity, redirect to the parent activity page
  const { activity: parentActivity } = await getActivityBySlug(slug);
  if (parentActivity) {
    redirect(`/activities/${slug}`);
  }

  notFound();
}

