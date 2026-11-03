import { getBlogListingData, getAllTripsData, getAllActivitiesData, getSiteSettings } from "@/lib/server-api";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const [settings, tripsData, blogData, activitiesData] = await Promise.all([
    getSiteSettings(),
    getAllTripsData(),
    getBlogListingData(),
    getAllActivitiesData(),
  ]);
  const siteUrl = getSiteUrl(settings);
  const today = new Date().toISOString().slice(0, 10);

  const entries: SitemapEntry[] = [
    { loc: "/", changefreq: "daily", priority: "1.0" },
    { loc: "/trips", changefreq: "daily", priority: "0.9" },
    { loc: "/destinations", changefreq: "weekly", priority: "0.8" },
    { loc: "/activities", changefreq: "weekly", priority: "0.8" },
    { loc: "/blogs", changefreq: "weekly", priority: "0.8" },
    { loc: "/team", changefreq: "monthly", priority: "0.5" },
    { loc: "/testimonials", changefreq: "monthly", priority: "0.5" },
    { loc: "/about", changefreq: "monthly", priority: "0.5" },
    { loc: "/contact", changefreq: "monthly", priority: "0.6" },
    { loc: "/customize-trip", changefreq: "monthly", priority: "0.6" },
  ];

  tripsData.trips.forEach((trip) => {
    entries.push({ loc: `/trips/${trip.slug}`, changefreq: "weekly", priority: "0.8" });
  });
  tripsData.destinations.forEach((destination) => {
    if (destination.slug) {
      entries.push({
        loc: `/trips/destination/${destination.slug}`,
        changefreq: "weekly",
        priority: "0.6",
      });
    }
  });
  activitiesData.activities.forEach((activity) => {
    if (activity.slug) {
      entries.push({
        loc: `/activities/${activity.slug}`,
        changefreq: "weekly",
        priority: "0.7",
      });
    }
  });
  blogData.articles.forEach((article) => {
    entries.push({
      loc: `/blogs/${article.slug}`,
      lastmod: article.published_at?.slice(0, 10) || today,
      changefreq: "monthly",
      priority: "0.6",
    });
  });

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (entry) =>
        `  <url><loc>${escapeXml(`${siteUrl}${entry.loc}`)}</loc>` +
        (entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : "") +
        (entry.changefreq ? `<changefreq>${entry.changefreq}</changefreq>` : "") +
        (entry.priority ? `<priority>${entry.priority}</priority>` : "") +
        "</url>"
    ),
    "</urlset>",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
