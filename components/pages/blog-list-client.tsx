"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Eye, Search, UserRound, BookOpen } from "lucide-react";
import { ArticleItem, ArticleCategoryItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface BlogListClientProps {
  initialArticles: ArticleItem[];
  categories: ArticleCategoryItem[];
  activeCategorySlug?: string;
}

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BlogListClient({
  initialArticles,
  categories,
  activeCategorySlug,
}: BlogListClientProps) {
  const [articles, setArticles] = useState<ArticleItem[]>(initialArticles);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (initialArticles && initialArticles.length > 0) return;
    const endpoint = activeCategorySlug
      ? `/articles/published?per_page=60&article_category_id=${
          categories.find((c) => c.slug === activeCategorySlug)?.id ?? ""
        }`
      : "/articles/published?per_page=60";
    api
      .get<ArticleItem[]>(endpoint)
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : (res.data as { data?: ArticleItem[] })?.data || [];
        setArticles(list);
      })
      .catch(() => {});
  }, [initialArticles, activeCategorySlug, categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.short_description?.toLowerCase().includes(q)
    );
  }, [articles, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16 space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search travel guides..."
            className="w-full h-11 pl-9 pr-3 rounded-full border border-gray-300 bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-[#00456C]"
          />
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Link
              href="/blogs"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                !activeCategorySlug
                  ? "bg-[#32A85A] text-white"
                  : "bg-white text-[#33475B] border border-[#DCEAF4] hover:border-[#32A85A]"
              }`}
            >
              All Guides
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/blogs/category/${category.slug}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  activeCategorySlug === category.slug
                    ? "bg-[#32A85A] text-white"
                    : "bg-white text-[#33475B] border border-[#DCEAF4] hover:border-[#32A85A]"
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E1EFF9] rounded-2xl p-12 text-center text-[#5D7180]">
          <BookOpen className="w-10 h-10 mx-auto mb-3 text-[#9DB4C4]" />
          <p className="text-sm">
            {query
              ? `No travel guides match “${query}”.`
              : "No travel guides have been published yet. Please check back soon."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => {
            const image = getImageUrl(article.featured_image);
            return (
              <Link
                key={article.id}
                href={`/blogs/${article.slug}`}
                className="group bg-white border border-[#E1EFF9] rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative w-full h-52 bg-[#F0F7FB] overflow-hidden">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-10 h-10 text-[#9DB4C4]" />
                    </div>
                  )}
                  {article.article_category?.name && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#073B63]/80 text-white text-[11px] font-semibold">
                      {article.article_category.name}
                    </span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col gap-2">
                  <h2 className="font-poppins font-bold text-lg text-[#172B3A] leading-snug group-hover:text-[#32A85A] transition-colors">
                    {article.title}
                  </h2>
                  {article.short_description && (
                    <p className="text-xs text-[#5D7180] line-clamp-3">
                      {article.short_description}
                    </p>
                  )}
                  <div className="mt-auto pt-3 flex flex-wrap items-center gap-3 text-[11px] text-[#8496A3]">
                    {article.author_name && (
                      <span className="flex items-center gap-1">
                        <UserRound className="w-3 h-3" />
                        {article.author_name}
                      </span>
                    )}
                    {article.published_at && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(article.published_at)}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {article.views_count ?? 0}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
