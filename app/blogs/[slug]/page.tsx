import type { Metadata } from "next";
import { getArticleBySlug } from "@/lib/server-api";
import { ArticleDetailClient } from "@/components/pages/article-detail-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Travel Guide Not Found | Universe Himalayan Treks" };
  }

  return {
    title:
      article.seo_title ||
      `${article.title} | Universe Himalayan Treks`,
    description:
      article.seo_description ||
      article.short_description ||
      "Read this travel guide from Universe Himalayan Treks.",
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { article, related } = await getArticleBySlug(slug);

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      <ArticleDetailClient initialArticle={article} slug={slug} related={related} />
    </div>
  );
}
