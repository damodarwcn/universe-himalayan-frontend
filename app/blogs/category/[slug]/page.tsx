import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getBlogCategoryData, getSiteSettings } from "@/lib/server-api";
import { buildSeo } from "@/lib/seo";
import { BlogListClient } from "@/components/pages/blog-list-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface BlogCategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogCategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await getBlogCategoryData(slug);
  const settings = await getSiteSettings();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const name = category?.name || slug;
  return buildSeo(settings, {
    title: category?.seo_title || `${name} Travel Guides | ${siteName}`,
    description:
      category?.seo_description ||
      `Read ${name.toLowerCase()} travel guides and advice from ${siteName}.`,
    keywords: category?.seo_keywords,
    path: `/blogs/category/${slug}`,
    kind: "page",
    image: category?.seo_og_image || category?.image,
  });
}

export default async function BlogCategoryPage({ params }: BlogCategoryPageProps) {
  const { slug } = await params;
  const { category, articles, categories } = await getBlogCategoryData(slug);
  const name = category?.name || slug;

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
          <Link href="/blogs" className="hover:text-[#0F5A8F] transition-colors">
            Travel Guide
          </Link>
          <span className="text-gray-300">/</span>
          <span className="font-semibold text-[#173B50]">{name}</span>
        </nav>

        <h1 className="font-clash font-bold text-2xl sm:text-3xl lg:text-4xl text-[#172B3A] tracking-tight">
          {name}
        </h1>
        {category?.description && (
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#5D7180]">
            {category.description}
          </p>
        )}
      </section>

      <BlogListClient
        initialArticles={articles}
        categories={categories}
        activeCategorySlug={slug}
      />
    </div>
  );
}
