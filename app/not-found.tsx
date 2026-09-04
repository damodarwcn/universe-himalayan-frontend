import type { Metadata } from "next";
import Link from "next/link";
import { Mountain, Home, Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found | Universe Himalayan Treks",
};

export default function NotFound() {
  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen flex flex-col items-center justify-center px-4 py-20">
      <div className="w-16 h-16 rounded-2xl bg-[#073B63] flex items-center justify-center mb-6">
        <Mountain className="w-8 h-8 text-white" />
      </div>
      <p className="font-clash font-bold text-6xl sm:text-7xl text-[#073B63] tracking-tight">404</p>
      <h1 className="font-clash font-bold text-2xl sm:text-3xl text-[#172B3A] mt-3 text-center">
        This Trail Doesn&rsquo;t Exist
      </h1>
      <p className="text-sm sm:text-base text-[#5D7180] mt-2 max-w-md text-center leading-relaxed">
        The page you are looking for may have been moved, renamed, or is simply off the beaten
        path. Let&rsquo;s get you back on track.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#073B63] hover:bg-[#062c49] text-white font-bold text-sm transition-all"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          href="/trips"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white font-bold text-sm transition-all"
        >
          <Compass className="w-4 h-4" />
          Explore Trips
        </Link>
      </div>
    </div>
  );
}
