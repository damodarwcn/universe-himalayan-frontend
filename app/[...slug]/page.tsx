import type { Metadata } from "next";
import { getCmsPage } from "@/lib/server-api";
import { CmsPageClient } from "@/components/pages/cms-page-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface CmsPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: CmsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCmsPage(slug.join("/"));

  if (!page) {
    return { title: "Page Not Found | Universe Himalayan Treks" };
  }

  return {
    title: page.meta_title || `${page.title} | Universe Himalayan Treks`,
    description: page.meta_description || page.short_description || undefined,
  };
}

export default async function CmsSlugPage({ params }: CmsPageProps) {
  const { slug } = await params;
  const page = await getCmsPage(slug.join("/"));

  // When SSR is blocked on Vercel the fetch silently returns null; instead of
  // calling notFound() immediately, let the client component retry from the
  // browser and only 404 if the page genuinely doesn't exist.
  return <CmsPageClient initialPage={page} slug={slug.join("/")} />;
}
