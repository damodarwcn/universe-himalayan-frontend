import type { Metadata } from "next";
import type { SiteSettings } from "@/lib/server-api";

/**
 * Central SEO helpers.
 *
 * Every value is resolved from the admin settings (group "seo" / "branding")
 * so titles, descriptions, social images, favicons, robots and JSON-LD schema
 * stay editable from Admin -> Settings without code changes.
 */

export const FALLBACK_SITE_URL = "https://universehimalayantreks.com";

export function isOn(value?: string | null): boolean {
  return value === "true" || value === "1";
}

export function getSiteUrl(settings?: SiteSettings): string {
  const raw = (
    settings?.seo_canonical_base ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    FALLBACK_SITE_URL
  ).trim();
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, "");
}

export function absoluteUrl(url: string | null | undefined, siteUrl: string): string {
  if (!url) return siteUrl;
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${siteUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}

export type OgImageKind = "default" | "trip" | "blog" | "page";

/** Resolves the social share image: entity image -> per-type default -> global default -> logo. */
export function resolveOgImage(
  settings: SiteSettings | undefined,
  kind: OgImageKind = "default",
  entityImage?: string | null
): string | undefined {
  if (!settings) return entityImage || undefined;
  const candidates: Array<string | undefined> = [
    entityImage || undefined,
    kind === "trip" ? settings.seo_og_trip_image : undefined,
    kind === "blog" ? settings.seo_og_blog_image : undefined,
    kind === "page" ? settings.seo_og_page_image : undefined,
    settings.seo_og_image || settings.seo_og_default_image,
    settings.site_logo,
  ];
  return candidates.find((candidate) => !!candidate && candidate.trim().length > 0);
}

export function resolveFavicons(settings?: SiteSettings): Metadata["icons"] {
  const icon = settings?.site_favicon_32 || settings?.site_favicon || settings?.site_logo;
  const apple = settings?.site_apple_icon || settings?.site_icon_192 || icon;
  const icons: NonNullable<Metadata["icons"]> = {};

  if (icon) icons.icon = [{ url: icon }];
  if (apple) icons.apple = [{ url: apple }];
  if (icon) icons.shortcut = icon;

  return Object.keys(icons).length ? icons : undefined;
}

export interface SeoInput {
  title: string;
  description?: string;
  keywords?: string | null;
  path: string;
  kind?: OgImageKind;
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article" | "product";
  noIndex?: boolean;
}

export function buildSeo(
  settings: SiteSettings | undefined,
  {
    title,
    description,
    keywords,
    path,
    kind = "default",
    image,
    imageAlt,
    type = "website",
    noIndex,
  }: SeoInput
): Metadata {
  const siteUrl = getSiteUrl(settings);
  const siteName = settings?.site_name || "Universe Himalayan Treks";
  const resolvedDescription =
    description ||
    settings?.seo_description ||
    settings?.site_description ||
    "Himalayan trekking, peak climbing and tailor-made expeditions in Nepal.";
  const resolvedKeywords = keywords || settings?.seo_keywords || undefined;
  const ogImage = resolveOgImage(settings, kind, image);
  const canonical = absoluteUrl(path, siteUrl);
  const shouldIndex = !noIndex && !isOn(settings?.seo_noindex);

  const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title,
    description: resolvedDescription,
    alternates: { canonical },
    robots: shouldIndex
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false },
  };

  if (resolvedKeywords) {
    metadata.keywords = resolvedKeywords.split(",").map((k) => k.trim()).filter(Boolean);
  }

  metadata.openGraph = {
    type: type === "product" ? "website" : type,
    url: canonical,
    siteName,
    title,
    description: resolvedDescription,
    locale: settings?.seo_og_locale || "en_US",
    ...(ogImage
      ? {
          images: [
            {
              url: absoluteUrl(ogImage, siteUrl),
              width: 1200,
              height: 630,
              alt: imageAlt || title,
            },
          ],
        }
      : {}),
  };

  metadata.twitter = {
    card: (settings?.seo_twitter_card as "summary" | "summary_large_image") || "summary_large_image",
    title,
    description: resolvedDescription,
    ...(settings?.seo_twitter_site ? { site: settings.seo_twitter_site } : {}),
    ...(ogImage ? { images: [absoluteUrl(ogImage, siteUrl)] } : {}),
  };

  if (settings?.seo_google_verification || settings?.seo_bing_verification) {
    metadata.verification = {
      ...(settings.seo_google_verification
        ? { google: settings.seo_google_verification }
        : {}),
      ...(settings.seo_bing_verification
        ? { other: { "msvalidate.01": settings.seo_bing_verification } }
        : {}),
    };
  }

  const icons = resolveFavicons(settings);
  if (icons) metadata.icons = icons;

  return metadata;
}

/* ---------------------------------- JSON-LD --------------------------------- */

type JsonLdNode = Record<string, unknown>;

function socialProfiles(settings?: SiteSettings): string[] {
  if (!settings?.schema_same_as) return [];
  return settings.schema_same_as
    .split(/[\n,]/)
    .map((url) => url.trim())
    .filter(Boolean);
}

function addressNode(settings?: SiteSettings): JsonLdNode | undefined {
  const street = settings?.schema_address_street;
  const city = settings?.schema_address_city;
  const country = settings?.schema_address_country;
  if (!street && !city && !country) return undefined;

  return {
    "@type": "PostalAddress",
    ...(street ? { streetAddress: street } : {}),
    ...(city ? { addressLocality: city } : {}),
    ...(settings?.schema_address_region ? { addressRegion: settings.schema_address_region } : {}),
    ...(settings?.schema_address_postal ? { postalCode: settings.schema_address_postal } : {}),
    ...(country ? { addressCountry: country } : {}),
  };
}

export function buildOrganizationSchema(settings?: SiteSettings): JsonLdNode | null {
  if (!settings || !isOn(settings.schema_enabled)) return null;

  const siteUrl = getSiteUrl(settings);
  const name = settings.schema_org_name || settings.site_name;
  if (!name) return null;

  const logo = settings.schema_org_logo || settings.site_logo;
  const address = addressNode(settings);
  const sameAs = socialProfiles(settings);

  return {
    "@context": "https://schema.org",
    "@type": settings.schema_org_type || "TravelAgency",
    "@id": `${siteUrl}/#organization`,
    name,
    ...(settings.schema_org_legal_name ? { legalName: settings.schema_org_legal_name } : {}),
    url: siteUrl,
    ...(settings.schema_org_description || settings.site_description
      ? { description: settings.schema_org_description || settings.site_description }
      : {}),
    ...(logo ? { logo: absoluteUrl(logo, siteUrl), image: absoluteUrl(logo, siteUrl) } : {}),
    ...(settings.schema_org_phone || settings.site_phone
      ? { telephone: settings.schema_org_phone || settings.site_phone }
      : {}),
    ...(settings.schema_org_email || settings.site_email
      ? { email: settings.schema_org_email || settings.site_email }
      : {}),
    ...(address ? { address } : {}),
    ...(settings.schema_org_price_range ? { priceRange: settings.schema_org_price_range } : {}),
    ...(settings.schema_org_founding_year
      ? { foundingDate: settings.schema_org_founding_year }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(settings.schema_org_lat && settings.schema_org_lng
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: settings.schema_org_lat,
            longitude: settings.schema_org_lng,
          },
        }
      : {}),
  };
}

export function buildWebsiteSchema(settings?: SiteSettings): JsonLdNode | null {
  if (!settings || !isOn(settings.schema_enabled) || !isOn(settings.schema_search_action)) {
    return null;
  }

  const siteUrl = getSiteUrl(settings);

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: settings.site_name || "Universe Himalayan Treks",
    publisher: { "@id": `${siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/trips?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export interface ProductSchemaInput {
  id: number | string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  price?: number | null;
  discountedPrice?: number | null;
  tripCode?: string | null;
  rating?: number | null;
  reviewsCount?: number | null;
  activityNames?: string[];
  destinationName?: string | null;
}

export function buildProductSchema(
  settings: SiteSettings | undefined,
  input: ProductSchemaInput
): JsonLdNode | null {
  if (!settings || !isOn(settings.schema_enabled) || !isOn(settings.schema_product_enabled)) {
    return null;
  }

  const siteUrl = getSiteUrl(settings);
  const url = `${siteUrl}/trips/${input.slug}`;
  const image = resolveOgImage(settings, "trip", input.image);
  const price = input.discountedPrice && input.discountedPrice > 0 ? input.discountedPrice : input.price;
  const brand = settings.schema_product_brand || settings.site_name;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: input.name,
    sku: input.tripCode || `trip-${input.id}`,
    url,
    ...(input.description ? { description: input.description.replace(/<[^>]*>/g, " ") } : {}),
    ...(image ? { image: [absoluteUrl(image, siteUrl)] } : {}),
    ...(brand
      ? { brand: { "@type": "Brand", name: brand } }
      : {}),
    ...(input.destinationName
      ? {
          areaServed: input.destinationName,
        }
      : {}),
    ...(input.activityNames?.length
      ? { category: input.activityNames.join(", ") }
      : {}),
    ...(isOn(settings.schema_product_include_rating) && input.rating && input.reviewsCount
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: input.rating,
            reviewCount: input.reviewsCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(price && price > 0
      ? {
          offers: {
            "@type": "Offer",
            price: Number(price).toFixed(2),
            priceCurrency: settings.schema_product_currency || "USD",
            availability: `https://schema.org/${
              settings.schema_product_availability || "InStock"
            }`,
            itemCondition: `https://schema.org/${
              settings.schema_product_condition || "NewCondition"
            }`,
            url,
            ...(settings.schema_product_valid_days
              ? {
                  priceValidUntil: new Date(
                    Date.now() +
                      Number(settings.schema_product_valid_days || 365) * 86400000
                  )
                    .toISOString()
                    .slice(0, 10),
                }
              : {}),
            seller: { "@id": `${siteUrl}/#organization` },
          },
        }
      : {}),
  };
}

export interface ArticleSchemaInput {
  title: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  author?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export function buildArticleSchema(
  settings: SiteSettings | undefined,
  input: ArticleSchemaInput
): JsonLdNode | null {
  if (!settings || !isOn(settings.schema_enabled) || !isOn(settings.schema_article_enabled)) {
    return null;
  }

  const siteUrl = getSiteUrl(settings);
  const url = `${siteUrl}/blogs/${input.slug}`;
  const image = resolveOgImage(settings, "blog", input.image);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    headline: input.title.slice(0, 110),
    url,
    ...(input.description ? { description: input.description } : {}),
    ...(image ? { image: [absoluteUrl(image, siteUrl)] } : {}),
    datePublished: input.publishedAt || undefined,
    dateModified: input.updatedAt || input.publishedAt || undefined,
    author: {
      "@type": input.author ? "Person" : "Organization",
      name: input.author || settings.site_name || "Universe Himalayan Treks",
    },
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbSchema(
  settings: SiteSettings | undefined,
  items: BreadcrumbItem[]
): JsonLdNode | null {
  if (!settings || !isOn(settings.schema_enabled) || !isOn(settings.schema_breadcrumbs)) {
    return null;
  }

  const siteUrl = getSiteUrl(settings);

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, siteUrl),
    })),
  };
}
