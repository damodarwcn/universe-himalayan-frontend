import Link from "next/link";
import Image from "next/image";
import { ArticleItem, SiteSettings } from "@/lib/server-api";
import { ArrowRight } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface TravelStoriesProps {
  articles: ArticleItem[];
  settings?: SiteSettings;
}

export function TravelStories({ articles, settings }: TravelStoriesProps) {
  const tag = settings?.homepage_stories_tag || "Travel Stories & updates";
  const title = settings?.homepage_stories_title || "Your Journey";
  const linkText = settings?.homepage_stories_link_text || "See all Blogs";
  const linkUrl = settings?.homepage_stories_link_url || "/blogs";

  if (!articles || articles.length === 0) {
    return null;
  }

  const mainArticle = articles[0];
  const middleArticle = articles.length > 1 ? articles[1] : null;
  const rightArticles = articles.slice(2, 5);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const renderAuthorDate = (author?: string, publishedAt?: string) => {
    const parts: string[] = [];
    if (author) parts.push(`by ${author}`);
    const dateFormatted = formatDate(publishedAt);
    if (dateFormatted) parts.push(dateFormatted);
    if (parts.length === 0) return null;
    return (
      <p className="font-poppins font-semibold text-xs sm:text-[13px] text-[#32A85A] underline">
        {parts.join(" · ")}
      </p>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-poppins font-semibold text-xs uppercase tracking-[1.6px] text-[#32A85A]">
            {tag}
          </p>
          <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[42px] text-[#172B3A] mt-1 tracking-tight">
            {title}
          </h2>
        </div>

        <Link
          href={linkUrl}
          className="inline-flex items-center gap-1.5 font-poppins font-semibold text-base text-[#32A85A] hover:text-[#288849] capitalize transition-colors group"
        >
          <span>{linkText}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Grid Layout depending on number of articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Column 1: Featured Left Big Card */}
        {mainArticle && (
          <Link
            href={`/blogs/${mainArticle.slug}`}
            data-animate="story-column"
            className="flex flex-col space-y-4 group cursor-pointer block"
          >
            <div className="relative w-full h-[220px] rounded-lg overflow-hidden bg-gray-100 shadow-sm">
              <Image
                src={getImageUrl(mainArticle.featured_image)}
                alt={mainArticle.title}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="space-y-2">
              <h3 className="font-clash font-semibold text-xl sm:text-[22px] text-[#173B50] group-hover:text-[#136CA7] transition-colors leading-snug">
                {mainArticle.title}
              </h3>
              {mainArticle.short_description && (
                <p className="font-poppins font-medium text-sm text-[#404040] line-clamp-2 leading-relaxed">
                  {mainArticle.short_description}
                </p>
              )}
              {renderAuthorDate(mainArticle.author_name, mainArticle.published_at)}
            </div>
          </Link>
        )}

        {/* Column 2: Middle Overlay Card */}
        {middleArticle && (
          <Link
            href={`/blogs/${middleArticle.slug}`}
            data-animate="story-column"
            className="relative block h-[360px] rounded-lg overflow-hidden shadow-md group cursor-pointer"
          >
            <Image
              src={getImageUrl(middleArticle.featured_image)}
              alt={middleArticle.title}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6 space-y-2 z-10">
              <h3 className="font-clash font-semibold text-xl sm:text-[22px] text-white group-hover:text-emerald-300 transition-colors leading-snug">
                {middleArticle.title}
              </h3>
              {renderAuthorDate(middleArticle.author_name, middleArticle.published_at)}
            </div>
          </Link>
        )}

        {/* Column 3: Right Stacked Compact Cards */}
        {rightArticles.length > 0 && (
          <div data-animate="story-column" className="flex flex-col justify-between space-y-4">
            {rightArticles.map((article) => (
              <Link
                key={article.id}
                href={`/blogs/${article.slug}`}
                className="flex items-center gap-4 group cursor-pointer"
              >
                <div className="relative w-[118px] h-[94px] rounded-lg overflow-hidden bg-gray-100 shrink-0 shadow-xs">
                  <Image
                    src={getImageUrl(article.featured_image)}
                    alt={article.title}
                    fill
                    sizes="118px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <h4 className="font-clash font-semibold text-base sm:text-lg text-[#173B50] group-hover:text-[#136CA7] transition-colors leading-tight line-clamp-2">
                    {article.title}
                  </h4>
                  {renderAuthorDate(article.author_name, article.published_at)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
