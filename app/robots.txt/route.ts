import { getSiteSettings } from "@/lib/server-api";
import { getSiteUrl, isOn } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl(settings);

  const custom = (settings.seo_robots_txt || "").trim();
  if (isOn(settings.seo_robots_custom) && custom) {
    return new Response(custom, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const noindex = isOn(settings.seo_noindex);
  const lines = [
    "User-agent: *",
    noindex ? "Disallow: /" : "Allow: /",
    ...(noindex ? [] : ["Disallow: /admin", "Disallow: /api", "Disallow: /login"]),
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
