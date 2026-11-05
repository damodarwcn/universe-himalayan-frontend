"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Eye,
  UserRound,
  Clock,
  ChevronRight,
  Share2,
  Copy,
  Check,
  MessageCircle,
  Compass,
} from "lucide-react";
import { toast } from "sonner";
import { ArticleDetail, ArticleItem, SiteSettings } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { parseTocAndInjectIds } from "@/lib/toc";
import { TableOfContents } from "@/components/blog/table-of-contents";

interface ArticleDetailClientProps {
  initialArticle: ArticleDetail | null;
  slug: string;
  related: ArticleItem[];
  settings?: SiteSettings;
}

function formatWhatsappNumber(rawPhone: string): string {
  let clean = rawPhone.replace(/[^\d+]/g, "").replace(/^\+/, "");
  if (clean.length === 10 && clean.startsWith("9")) {
    clean = "977" + clean;
  }
  return clean || "9779844555766";
}

export function ArticleDetailClient({
  initialArticle,
  slug,
  related,
  settings,
}: ArticleDetailClientProps) {
  const [article, setArticle] = useState<ArticleDetail | null>(initialArticle);
  const [isLoading, setIsLoading] = useState(!initialArticle);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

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

  // Parse Table of Contents & inject IDs into heading tags
  const { toc, contentWithIds } = useMemo(() => {
    return parseTocAndInjectIds(article?.content || "");
  }, [article?.content]);

  // ScrollSpy to highlight the active heading in TOC
  useEffect(() => {
    if (!toc.length) return;

    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const offset = 140;

      let current = "";
      for (const item of toc) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop - offset;
          if (scrollY >= top) {
            current = item.id;
          }
        }
      }

      if (current) {
        setActiveId(current);
      } else if (toc[0]) {
        setActiveId(toc[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [toc]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Article link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

  // Estimated reading time
  const rawWords = (
    (article.short_description || "") +
    " " +
    (article.content || "").replace(/<[^>]*>/g, " ")
  ).trim();
  const wordCount = rawWords ? rawWords.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // Phone / WhatsApp for expert CTA
  const rawPhone =
    settings?.site_whatsapp || settings?.site_phone || settings?.expert_phone || "+977 984-4555766";
  const whatsappClean = formatWhatsappNumber(rawPhone);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-[13px] font-poppins text-gray-500 overflow-x-auto pb-4 mb-2">
        <Link href="/" className="hover:text-[#32A85A] transition-colors shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        <Link href="/blogs" className="hover:text-[#32A85A] transition-colors shrink-0">
          Travel Guides
        </Link>
        {article.article_category?.name && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <Link
              href={`/blogs/category/${article.article_category.slug || ""}`}
              className="hover:text-[#32A85A] transition-colors shrink-0"
            >
              {article.article_category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        <span className="text-gray-800 font-semibold truncate max-w-xs">{article.title}</span>
      </nav>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column (8 cols on desktop) */}
        <article className="lg:col-span-8 min-w-0 space-y-6">
          {/* Category Pill */}
          {article.article_category?.name && (
            <Link
              href={`/blogs/category/${article.article_category.slug || ""}`}
              className="inline-block px-3 py-1 rounded-full bg-[#EBF7EF] text-[#1F7A43] text-xs font-bold uppercase tracking-wider hover:bg-[#d8f1e0] transition-colors"
            >
              {article.article_category.name}
            </Link>
          )}

          {/* Main Title */}
          <h1 className="font-clash font-bold text-2xl sm:text-3xl lg:text-[38px] text-[#172B3A] leading-tight tracking-tight">
            {article.title}
          </h1>

          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-[#5D7180] pb-2 border-b border-gray-200/80">
            {article.author_name && (
              <span className="flex items-center gap-1.5 font-medium text-gray-700">
                <UserRound className="w-3.5 h-3.5 text-[#32A85A]" />
                {article.author_name}
              </span>
            )}
            {article.published_at && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#00456C]" />
                {new Date(article.published_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#F05A22]" />
              {readingTime} min read
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-gray-400" />
              {article.views_count ?? 0} views
            </span>
          </div>

          {/* Featured Image */}
          {image && (
            <div className="rounded-2xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={article.title}
                className="w-full max-h-[480px] object-cover rounded-2xl"
              />
            </div>
          )}

          {/* Short Description Lead */}
          {article.short_description && (
            <p className="text-base sm:text-[18px] text-[#2C3E50] font-normal leading-relaxed italic border-l-3 border-[#32A85A] pl-4 py-0.5 my-4">
              {article.short_description}
            </p>
          )}

          {/* In-content Table of Contents (Mobile & Tablet, or collapsible inline) */}
          {toc.length > 0 && (
            <TableOfContents
              items={toc}
              activeId={activeId}
              variant="inline"
            />
          )}

          {/* Article Full Content with Injected Heading IDs */}
          <div className="mt-6">
            {hasContent ? (
              <div
                className="page-prose text-[#33475B] leading-relaxed text-[16px]"
                dangerouslySetInnerHTML={{ __html: contentWithIds }}
              />
            ) : (
              <p className="text-sm text-[#5D7180]">
                The full text of this travel guide is not available yet.
              </p>
            )}
          </div>

          {/* Share Article Bar */}
          <div className="pt-6 mt-10 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-clash font-semibold text-sm sm:text-base text-[#172B3A]">
                Found this guide useful?
              </h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Share with your trekking buddies planning their next Himalayan journey.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `${article.title} - Read more on Universe Himalayan Treks: `
                )}${typeof window !== "undefined" ? encodeURIComponent(window.location.href) : ""}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on WhatsApp"
                className="h-9 px-3 rounded-lg bg-[#25D366] hover:bg-[#1eb855] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="h-9 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#32A85A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Link"}</span>
              </button>
            </div>
          </div>
        </article>

        {/* Right Sidebar (4 cols on desktop - sticky) */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* 1. Desktop Sticky Table of Contents */}
          {toc.length > 0 && (
            <div className="hidden lg:block">
              <TableOfContents
                items={toc}
                activeId={activeId}
                variant="sticky"
              />
            </div>
          )}

          {/* 2. Trek Planning / Talk to Expert CTA Card */}
          <div className="bg-gray-50/80 rounded-2xl border border-gray-200/80 p-6 font-poppins space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#E8F5EE] text-[#1F7A43] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-[#32A85A]" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#005B82] uppercase tracking-wider block">
                  Trip Planning Support
                </span>
                <h4 className="font-clash font-bold text-base text-[#172B3A]">
                  Planning This Trek?
                </h4>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Have questions about permits, difficulty, or itineraries? Our local Himalayan guides are here to help you plan seamlessly.
            </p>

            <div className="space-y-2 pt-1">
              <a
                href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                  `Hello Universe Himalayan, I am reading "${article.title}" and would like to ask some questions.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1eb855] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <MessageCircle className="w-4 h-4 fill-white text-white" />
                <span>Chat on WhatsApp</span>
              </a>

              <Link
                href="/customize-trip"
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <span>Request Custom Itinerary</span>
              </Link>
            </div>
          </div>

          {/* 3. Related Travel Guides in Sidebar */}
          {related.length > 0 && (
            <div className="bg-gray-50/80 rounded-2xl border border-gray-200/80 p-5 font-poppins space-y-3">
              <h4 className="font-clash font-bold text-sm text-[#172B3A] pb-2 border-b border-gray-100">
                More Travel Guides
              </h4>

              <div className="space-y-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/blogs/${item.slug}`}
                    className="group flex items-start gap-3 hover:bg-gray-50 p-2 rounded-xl transition-colors"
                  >
                    {item.featured_image && (
                      <div className="relative w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-gray-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getImageUrl(item.featured_image)}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h5 className="font-clash font-medium text-xs text-[#172B3A] group-hover:text-[#32A85A] line-clamp-2 leading-snug">
                        {item.title}
                      </h5>
                      {item.published_at && (
                        <span className="text-[10px] text-gray-400 mt-1 block">
                          {new Date(item.published_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Related Articles Section */}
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
                {item.featured_image && (
                  <div className="relative w-full h-36 rounded-lg overflow-hidden mb-3 bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getImageUrl(item.featured_image)}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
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
