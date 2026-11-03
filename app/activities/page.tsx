import { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllActivitiesData, getSiteSettings } from "@/lib/server-api";
import { ActivitiesPageClient } from "@/components/activities/activities-page-client";
import { buildSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  return buildSeo(settings, {
    title: `Trekking Activities & Adventures | ${siteName}`,
    description:
      "Explore trekking, peak climbing, expeditions, tours and adventure sports across the Himalayas.",
    path: "/activities",
  });
}

export default async function ActivitiesPage() {
  const { activities } = await getAllActivitiesData();

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header: breadcrumb (left) + heading only */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-[#5D7180] mb-3"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#0F5A8F] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="font-semibold text-[#173B50]">Activities</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Explore Trekking Activities
        </h1>
      </section>

      <ActivitiesPageClient initialActivities={activities} />
    </div>
  );
}
