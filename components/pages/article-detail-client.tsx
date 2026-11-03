"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Eye, UserRound } from "lucide-react";
import { ArticleDetail, ArticleItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface ArticleDetailClientProps {
  initialArticle: ArticleDetail | null;
  slug: string;
  related: ArticleItem[];
}

export function ArticleDetailClient({
  initialArticle,
  slug,
  related,
}: ArticleDetailClientProps) {
  const [article, setArticle] = useState<ArticleDetail | null>(initialArticle);
  const [isLoading, setIsLoading] = useState(!initialArticle);

  useEffect(() => {
    if (initialArticle) return;
    setIsLoading(true);
    api
      .get<ArticleDetail>(`/articles/slug/${encodeURIComponent(slug)}`)
      .then((res) => {
        const data = res.data as ArticleDetail | { data?: ArticleDetail };
        setArticle(data && "data" in data && data.data ? data.data : (data as ArticleDetail));
      })
      .catch(() => setArticle(null))
      .finally(() => setIsLoading(false));
  }, [initialArticle, slug]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-[#5D7180]">
        Loading article...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-clash font-bold text-2xl text-[#172B3A]">
          Travel guide not found
        </h1>
        <p className="text-sm text-[#5D7180]">
          This article may have been moved or unpublished.
        </p>
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to travel guides
        </Link>
      </div>
    );
  }

  const image = getImageUrl(article.featured_image);
  const hasContent =
    article.content && article.content.replace(/<[^>]*>/g, "").trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        href="/blogs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5A8F] hover:text-[#32A85A] transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All travel guides
      </Link>

      {article.article_category?.name && (
        <Link
          href={`/blogs/category/${article.article_category.slug || ""}`}
          className="inline-block px-2.5 py-1 rounded-md bg-[#DFF9FF] text-[#0F5A8F] text-[11px] font-bold uppercase tracking-wide mb-3"
        >
          {article.article_category.name}
        </Link>
      )}

      <h1 className="font-clash font-bold text-2xl sm:text-3xl lg:text-4xl text-[#172B3A] leading-tight tracking-tight">
        {article.title}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#5D7180]">
        {article.author_name && (
          <span className="flex items-center gap-1.5">
            <UserRound className="w-3.5 h-3.5" />
            {article.author_name}
          </span>
        )}
        {article.published_at && (
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(article.published_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5" />
          {article.views_count ?? 0} views
        </span>
      </div>

      {image && (
        <div className="mt-6 rounded-2xl overflow-hidden border border-[#E1EFF9]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={article.title} className="w-full max-h-[440px] object-cover" />
        </div>
      )}

      {article.short_description && (
        <p className="mt-6 text-base text-[#33475B] font-medium leading-relaxed">
          {article.short_description}
        </p>
      )}

      <div className="mt-4">
        {hasContent ? (
          <div
            className="page-prose text-[#33475B] leading-relaxed text-[15px]"
            dangerouslySetInnerHTML={{ __html: article.content as string }}
          />
        ) : (
          <p className="text-sm text-[#5D7180]">
            The full text of this travel guide is not available yet.
          </p>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t border-[#E1EFF9] pt-8">
          <h2 className="font-clash font-bold text-xl text-[#172B3A] mb-4">
            Related travel guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/blogs/${item.slug}`}
                className="group bg-white border border-[#E1EFF9] rounded-xl p-4 hover:shadow-lg transition-all"
              >
                <span className="block text-sm font-semibold text-[#172B3A] group-hover:text-[#32A85A] leading-snug">
                  {item.title}
                </span>
                {item.published_at && (
                  <span className="mt-2 block text-[11px] text-[#8496A3]">
                    {new Date(item.published_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
