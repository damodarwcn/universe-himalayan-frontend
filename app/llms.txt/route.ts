import { getBlogListingData, getAllTripsData, getAllActivitiesData, getSiteSettings } from "@/lib/server-api";
import { getSiteUrl, isOn } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface LlmsSection {
  heading?: string;
  body?: string;
}

export async function GET() {
  const settings = await getSiteSettings();

  if (settings.llms_enabled === "false") {
    return new Response("llms.txt disabled", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const [tripsData, blogData, activitiesData] = await Promise.all([
    getAllTripsData(),
    getBlogListingData(),
    getAllActivitiesData(),
  ]);
  const siteUrl = getSiteUrl(settings);
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const summary =
    settings.llms_summary ||
    settings.seo_description ||
    settings.site_description ||
    "Himalayan trekking, peak climbing and tailor-made expeditions across Nepal, Tibet and Bhutan.";

  const lines: string[] = [`# ${siteName}`, "", `> ${summary}`, ""];

  const org = [
    settings.site_address ? `Address: ${settings.site_address}` : "",
    settings.site_phone ? `Phone: ${settings.site_phone}` : "",
    settings.site_email ? `Email: ${settings.site_email}` : "",
    `Website: ${siteUrl}`,
  ].filter(Boolean);
  if (org.length) lines.push("## Contact", "", ...org, "");

  if (tripsData.trips.length) {
    lines.push("## Trips", "");
    tripsData.trips.slice(0, 60).forEach((trip) => {
      const price = trip.default_price ? ` - from US$${trip.default_price}` : "";
      lines.push(`- [${trip.title}](${siteUrl}/trips/${trip.slug})${price}`);
    });
    lines.push("");
  }

  if (tripsData.destinations.length) {
    lines.push("## Destinations", "");
    tripsData.destinations.slice(0, 40).forEach((destination) => {
      if (destination.slug) {
        lines.push(`- [${destination.name}](${siteUrl}/trips/destination/${destination.slug})`);
      }
    });
    lines.push("");
  }

  if (activitiesData.activities.length) {
    lines.push("## Activities", "");
    activitiesData.activities.forEach((activity) => {
      lines.push(`- [${activity.name}](${siteUrl}/activities/${activity.slug})`);
    });
    lines.push("");
  }

  if (blogData.articles.length) {
    lines.push("## Travel guides", "");
    blogData.articles.slice(0, 40).forEach((article) => {
      lines.push(`- [${article.title}](${siteUrl}/blogs/${article.slug})`);
    });
    lines.push("");
  }

  lines.push("## Key pages", "");
  [
    ["Home", "/"],
    ["All trips", "/trips"],
    ["All activities", "/activities"],
    ["Destinations", "/destinations"],
    ["Travel guide", "/blogs"],
    ["Our team", "/team"],
    ["Testimonials", "/testimonials"],
    ["About us", "/about"],
    ["Contact", "/contact"],
    ["Customize a trip", "/customize-trip"],
  ].forEach(([label, path]) => lines.push(`- [${label}](${siteUrl}${path})`));
  lines.push("");

  let sections: LlmsSection[] = [];
  if (settings.llms_sections) {
    try {
      const parsed = JSON.parse(settings.llms_sections);
      if (Array.isArray(parsed)) sections = parsed as LlmsSection[];
    } catch {
      sections = [];
    }
  }
  sections.forEach((section) => {
    if (!section.heading && !section.body) return;
    if (section.heading) lines.push(`## ${section.heading}`, "");
    if (section.body) lines.push(section.body, "");
  });

  if (isOn(settings.llms_extra_md) && settings.llms_extra_md) {
    lines.push(settings.llms_extra_md, "");
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
