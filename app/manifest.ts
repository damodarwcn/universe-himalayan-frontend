import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/server-api";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getSiteSettings();
  const icon = settings.site_icon_192 || settings.site_favicon || settings.site_favicon_32;
  const siteName = settings.site_name || "Universe Himalayan Treks";

  return {
    name: siteName,
    short_name: siteName.split(" ")[0] || "Universe",
    description: settings.seo_description || settings.site_description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#073B63",
    icons: icon
      ? [
          {
            src: icon,
            sizes: "192x192",
            type: icon.endsWith(".svg") ? "image/svg+xml" : "image/png",
          },
        ]
      : [],
    ...(getSiteUrl(settings) ? {} : {}),
  };
}
