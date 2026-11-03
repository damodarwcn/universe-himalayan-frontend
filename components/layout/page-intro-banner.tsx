"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";

interface PageIntro {
  page_key: string;
  title: string | null;
  description: string | null;
}

const SKIP_PREFIXES = ["/admin", "/login"];

function normalizePath(pathname: string): string {
  const clean = pathname.split("?")[0].replace(/^\/+|\/+$/g, "");
  return clean;
}

/**
 * Renders the admin-managed rich text description that sits on top of a page.
 * One page can have one description; empty pages simply render nothing.
 */
export function PageIntroBanner() {
  const pathname = usePathname();
  const [intro, setIntro] = useState<PageIntro | null>(null);

  useEffect(() => {
    if (!pathname || SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      setIntro(null);
      return;
    }

    const key = normalizePath(pathname);
    if (!key) {
      setIntro(null);
      return;
    }

    let cancelled = false;
    api
      .get<PageIntro | null>(`/page-intros/${key}`)
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        const hasContent = data?.description?.replace(/<[^>]*>/g, "").trim();
        setIntro(hasContent ? data : null);
      })
      .catch(() => {
        if (!cancelled) setIntro(null);
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!intro?.description) return null;

  return (
    <section className="w-full border-b border-[#E1EFF9] bg-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {intro.title && (
          <h2 className="font-clash font-bold text-lg sm:text-xl text-[#172B3A] mb-2">
            {intro.title}
          </h2>
        )}
        <div
          className="page-prose text-[#33475B] leading-relaxed text-[14px] sm:text-[15px]"
          dangerouslySetInnerHTML={{ __html: intro.description }}
        />
      </div>
    </section>
  );
}
