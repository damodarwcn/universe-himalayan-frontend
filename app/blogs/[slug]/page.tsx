import type { Metadata } from "next";
import { getArticleBySlug } from "@/lib/server-api";
import { ArticleDetailClient } from "@/components/pages/article-detail-client";
import { buildArticleSchema, buildBreadcrumbSchema, buildSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { article, settings } = await getArticleBySlug(slug);
  const siteName = settings.site_name || "Universe Himalayan Treks";

  if (!article) {
    return buildSeo(settings, {
      title: `Travel Guide Not Found | ${siteName}`,
      path: `/blogs/${slug}`,
      noIndex: true,
    });
  }

  return buildSeo(settings, {
    title: article.seo_title || `${article.title} | ${siteName}`,
    description:
      article.seo_description ||
      article.short_description ||
      "Read this travel guide from Universe Himalayan Treks.",
    keywords: article.seo_keywords,
    path: `/blogs/${slug}`,
    kind: "blog",
    image: article.featured_image,
    imageAlt: article.title,
    type: "article",
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { article, related, settings } = await getArticleBySlug(slug);

  const schema = article
    ? [
        buildArticleSchema(settings, {
          title: article.title,
          slug: article.slug,
          description: article.short_description,
          image: article.featured_image,
          author: article.author_name,
          publishedAt: article.published_at,
        }),
        buildBreadcrumbSchema(settings, [
          { name: "Home", path: "/" },
          { name: "Travel Guide", path: "/blogs" },
          ...(article.article_category
            ? [
                {
                  name: article.article_category.name,
                  path: `/blogs/category/${article.article_category.slug || ""}`,
                },
              ]
            : []),
          { name: article.title, path: `/blogs/${slug}` },
        ]),
      ]
    : [];

  return (
    <div className="bg-white font-poppins text-[#172B3A] antialiased min-h-screen">
      <JsonLd data={schema} />
      <ArticleDetailClient initialArticle={article} slug={slug} related={related} settings={settings} />
    </div>
  );
}
