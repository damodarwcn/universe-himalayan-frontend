"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Home } from "lucide-react";
import { PageItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { CmsPageContent } from "@/components/pages/cms-page-content";

interface CmsPageClientProps {
  initialPage: PageItem | null;
  slug: string;
}

export function CmsPageClient({ initialPage, slug }: CmsPageClientProps) {
  const [page, setPage] = useState<PageItem | null>(initialPage);
  const [checkedClient, setCheckedClient] = useState<boolean>(!!initialPage);

  useEffect(() => {
    // If SSR data is missing due to Vercel being blocked, fetch in browser
    if (!initialPage) {
      api
        .get<PageItem | { data?: PageItem }>(`/pages/slug/${slug}`)
        .then((res) => {
          const p =
            res.data && typeof res.data === "object" && "data" in res.data && res.data.data
              ? (res.data as { data?: PageItem }).data
              : (res.data as PageItem);
          if (p) {
            setPage(p);
          } else {
            setCheckedClient(true);
          }
        })
        .catch((err) => {
          console.error("Client CMS page fetch error:", err);
          setCheckedClient(true);
        });
    }
  }, [initialPage, slug]);

  if (!page) {
    if (checkedClient) {
      notFound();
    }
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="text-sm text-[#5D7180]">Loading page...</div>
      </div>
    );
  }

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header: breadcrumb (left) + heading only */}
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