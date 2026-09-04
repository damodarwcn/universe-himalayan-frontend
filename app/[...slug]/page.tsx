import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Home } from "lucide-react";
import { getCmsPage } from "@/lib/server-api";
import { CmsPageContent } from "@/components/pages/cms-page-content";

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

  if (!page) {
    notFound();
  }

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header: breadcrumb (left) + heading only (matches About page) */}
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
          <span className="font-semibold text-[#173B50]">{page.title}</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          {page.title}
        </h1>
      </section>

      {/* Page content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
        <div className="max-w-4xl">
          <CmsPageContent content={page.content} />
        </div>
      </section>
    </div>
  );
}
