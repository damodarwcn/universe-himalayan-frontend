import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getTeamPageData } from "@/lib/server-api";
import { TeamDirectory } from "@/components/pages/team-directory";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our Team & Guides | Universe Himalayan Treks",
  description:
    "Meet the licensed mountain guides, trek leaders and travel experts behind every Universe Himalayan Treks adventure.",
};

export default async function TeamPage() {
  const { members } = await getTeamPageData();

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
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
          <span className="font-semibold text-[#173B50]">Our Team</span>
        </nav>

        <h1 className="font-clash font-bold text-2xl sm:text-3xl lg:text-4xl text-[#172B3A] tracking-tight">
          Meet Our Team &amp; Guides
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#5D7180]">
          Certified mountain guides, trek leaders and travel planners who turn Himalayan
          dreams into safe, memorable journeys.
        </p>
      </section>

      <TeamDirectory initialMembers={members} />
    </div>
  );
}
