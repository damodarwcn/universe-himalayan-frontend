import { Metadata } from "next";
import { getActivityPageData } from "@/lib/server-api";
import { ActivityDetailClient } from "@/components/activities/activity-detail-client";
import { buildBreadcrumbSchema, buildSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ActivitySlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ActivitySlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { activity, settings } = await getActivityPageData(slug);

  const title = activity?.seo_title || activity?.name || slug.replace(/-/g, " ").toUpperCase();
  const siteName = settings.site_name || "Universe Himalayan Treks";

  return buildSeo(settings, {
    title: `${title} | ${siteName}`,
    description:
      activity?.seo_description ||
      activity?.description?.replace(/<[^>]*>/g, " ").slice(0, 200) ||
      `Explore ${title} trips and packages in Nepal.`,
    keywords: activity?.seo_keywords,
    path: `/activities/${slug}`,
    kind: "page",
    image: activity?.seo_og_image || activity?.image,
  });
}

export default async function ActivitySlugPage({ params }: ActivitySlugPageProps) {
  const { slug } = await params;
  const { activity, settings } = await getActivityPageData(slug);

  const breadcrumb = buildBreadcrumbSchema(settings, [
    { name: "Home", path: "/" },
    { name: "Activities", path: "/activities" },
    { name: activity?.name || slug, path: `/activities/${slug}` },
  ]);

  return (
    <>
      <JsonLd data={breadcrumb} />
      <ActivityDetailClient initialActivity={activity} slug={slug} />
    </>
  );
}
