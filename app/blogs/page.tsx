import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getBlogListingData, getSiteSettings } from "@/lib/server-api";
import { buildSeo } from "@/lib/seo";
import { BlogListClient } from "@/components/pages/blog-list-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  return buildSeo(settings, {
    title: `Travel Guides & Trekking Tips | ${siteName}`,
    description:
      "Nepal travel guides, trekking tips, packing advice and cultural stories from our mountain team.",
    path: "/blogs",
    kind: "page",
  });
}

export default async function BlogsPage() {
  const { articles, categories } = await getBlogListingData();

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
          <span className="font-semibold text-[#173B50]">Travel Guide</span>
        </nav>

        <h1 className="font-clash font-bold text-2xl sm:text-3xl lg:text-4xl text-[#172B3A] tracking-tight">
          Travel Guide
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#5D7180]">
          Practical tips, route guides and cultural stories to help you prepare for the
          Himalayas.
        </p>
      </section>

      <BlogListClient initialArticles={articles} categories={categories} />
    </div>
  );
}
