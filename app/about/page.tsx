import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, ShieldCheck, Users, Compass, Home } from "lucide-react";
import { getAboutData } from "@/lib/server-api";
import { CmsPageContent } from "@/components/pages/cms-page-content";
import { AboutTeamSection } from "@/components/pages/about-team-section";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "About Us | Universe Himalayan Treks",
  description:
    "Learn about Universe Himalayan Treks Pvt. Ltd - a trusted Nepal-based trekking and expedition company.",
};

const fallbackContent = (
  <div className="space-y-4">
    <h2>Who We Are</h2>
    <p>
      Universe Himalayan Treks Pvt. Ltd is a trusted Nepal-based travel company with deep roots in
      the Himalayas. We guide trekkers, climbers and explorers through Nepal&rsquo;s most
      spectacular mountain regions, combining local Sherpa expertise with international service
      standards.
    </p>
    <h2>What We Do</h2>
    <p>
      We specialize in Himalayan trekking, peak climbing, cultural tours and tailor-made
      expeditions. Every itinerary is handcrafted by our team and led by government-licensed,
      English-speaking guides who know every ridge, teahouse and trailhead personally.
    </p>
    <h2>Our Commitment</h2>
    <p>
      We keep group sizes small, follow international safety protocols and support the local
      communities we travel through. Your adventure is our passion &mdash; let us take you beyond
      the ordinary.
    </p>
  </div>
);

const values = [
  {
    icon: BadgeCheck,
    title: "Trusted by Travelers",
    desc: "We follow all safety rules and regulations for your journey.",
  },
  {
    icon: ShieldCheck,
    title: "Best Price Guarantee",
    desc: "Transparent prices with unmatched value and zero hidden fees.",
  },
  {
    icon: Users,
    title: "Experienced Team",
    desc: "Certified mountain guides and high-altitude emergency medics.",
  },
  {
    icon: Compass,
    title: "Small Group Tours",
    desc: "Intimate, flexible itineraries designed around your pace.",
  },
];

export default async function AboutPage() {
  const { page, teamMembers, settings } = await getAboutData();
  const siteName = settings?.site_name || "Universe Himalayan Treks";

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header: breadcrumb (left) + heading only */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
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
          <span className="font-semibold text-[#173B50]">About Us</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          About {siteName}
        </h1>
      </section>

      {/* Story content (editable from Admin → Pages → About Us) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
        <div className="max-w-4xl">
          {page?.content ? (
            <CmsPageContent content={page.content} />
          ) : (
            <div className="page-prose">{fallbackContent}</div>
          )}
        </div>
      </section>

      {/* Team */}
      <AboutTeamSection initialMembers={teamMembers} />

      {/* CTA strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="relative overflow-hidden rounded-md bg-[#073B63] px-6 py-10 sm:px-12 text-center">
          <div className="relative z-10 space-y-4">
            <h2 className="font-clash font-bold text-2xl sm:text-4xl text-white tracking-tight">
              Your Himalayan Adventure Awaits
            </h2>
            <p className="text-white/85 text-sm sm:text-base max-w-xl mx-auto">
              Browse our handcrafted treks and expeditions, or send us a booking request and let our
              experts plan the rest.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white font-bold text-sm transition-all"
              >
                Book a Trip
              </Link>
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm transition-all"
              >
                Explore Trips
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
