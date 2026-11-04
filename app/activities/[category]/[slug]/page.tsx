import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import { getActivityBySlug, getActivityPageData, getTripBySlug } from "@/lib/server-api";
import { ActivityDetailClient } from "@/components/activities/activity-detail-client";
import { buildBreadcrumbSchema, buildSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface NestedActivityPageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateMetadata({ params }: NestedActivityPageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const { activity, settings } = await getActivityPageData(slug);

  if (activity) {
    const title = activity?.seo_title || activity?.name || slug.replace(/-/g, " ").toUpperCase();
    const siteName = settings.site_name || "Universe Himalayan Treks";
    return buildSeo(settings, {
      title: `${title} | ${siteName}`,
      description:
        activity?.seo_description ||
        activity?.description?.replace(/<[^>]*>/g, " ").slice(0, 200) ||
        `Explore ${title} trips and packages in Nepal.`,
      keywords: activity?.seo_keywords,
      path: `/activities/${category}/${slug}`,
      kind: "page",
      image: activity?.seo_og_image || activity?.image,
    });
  }

  // If slug is a trip
  const { trip } = await getTripBySlug(slug);
  if (trip) {
    return {
      title: trip.seo_title || `${trip.title} | Universe Himalayan Treks`,
      description: trip.seo_description || trip.short_description || undefined,
    };
  }

  return { title: "Activities | Universe Himalayan Treks" };
}

export default async function NestedActivityPage({ params }: NestedActivityPageProps) {
  const { category, slug } = await params;

  // 1. If slug itself matches an activity, show that activity
  const { activity, settings } = await getActivityPageData(slug);
  if (activity) {
    const breadcrumb = buildBreadcrumbSchema(settings, [
      { name: "Home", path: "/" },
      { name: "Activities", path: "/activities" },
      { name: activity.name || slug, path: `/activities/${category}/${slug}` },
    ]);
    return (
      <>
        <JsonLd data={breadcrumb} />
        <ActivityDetailClient initialActivity={activity} slug={slug} />
      </>
    );
  }

  // 2. If slug matches a trip, redirect to the trip detail page
  const { trip } = await getTripBySlug(slug);
  if (trip) {
    redirect(`/trips/${slug}`);
  }

  // 3. If category matches an activity, redirect to the parent activity page
  const { activity: parentActivity } = await getActivityBySlug(category);
  if (parentActivity) {
    redirect(`/activities/${category}`);
  }

  notFound();
}
