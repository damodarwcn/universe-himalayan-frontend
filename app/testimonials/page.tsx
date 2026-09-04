import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { getAllTestimonialsPageData } from "@/lib/server-api";
import { TestimonialsPageClient } from "@/components/pages/testimonials-page-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Traveler Testimonials | Universe Himalayan Treks",
  description:
    "Read real reviews from trekkers and climbers who traveled with Universe Himalayan Treks in Nepal.",
};

export default async function TestimonialsPage() {
  const { testimonials } = await getAllTestimonialsPageData();

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header: breadcrumb (left) + heading only (matches About page) */}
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
          <span className="font-semibold text-[#173B50]">Testimonials</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Testimonials
        </h1>
      </section>

      <TestimonialsPageClient testimonials={testimonials} />

      {/* CTA */}
      <section className="px-4 sm:px-6 lg:px-8 pb-14">
        <div className="max-w-7xl mx-auto relative overflow-hidden rounded-2xl bg-[#073B63] px-6 py-10 sm:px-12 text-center">
          <div className="relative z-10 space-y-4">
            <h2 className="font-clash font-bold text-2xl sm:text-4xl text-white tracking-tight">
              Your Story Could Be Next
            </h2>
            <p className="text-white/85 text-sm sm:text-base max-w-xl mx-auto">
              Join hundreds of happy travelers and experience the Himalayas with a team that puts
              safety and hospitality first.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white font-bold text-sm transition-all"
              >
                Book Your Trip
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm transition-all"
              >
                Ask a Question
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
