import Image from "next/image";
import { Star, MessageSquareQuote } from "lucide-react";
import { TestimonialItem } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";

interface TripReviewsProps {
  testimonials?: TestimonialItem[];
  tripTitle: string;
}

export function TripReviews({ testimonials, tripTitle }: TripReviewsProps) {
  // Hide section completely if no testimonials attached to this trip
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  // Calculate average rating dynamically
  const totalRating = testimonials.reduce((acc, t) => acc + (t.rating || 5), 0);
  const avgRating = (totalRating / testimonials.length).toFixed(1);

  return (
    <div id="reviews" className="space-y-6 font-poppins text-gray-800 scroll-mt-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
            Traveler Reviews &amp; Experiences
          </h3>
          <p className="text-[12.5px] sm:text-[13.5px] text-gray-500 mt-0.5">
            Verified ratings and feedback from adventurers who completed this trek.
          </p>
        </div>

        {/* Overall Rating Pill */}
        <div className="flex items-center gap-3 bg-[#FFF8F0] border border-[#FFE7CC] px-4 py-2 rounded-xl shrink-0">
          <div className="flex text-[#FF9500]">
            {"★".repeat(Math.round(Number(avgRating)) || 5)}
          </div>
          <div className="text-[13.5px] font-bold text-[#172B3A]">
            <span className="text-base font-clash">{avgRating}</span> / 5.0 ({testimonials.length} {testimonials.length === 1 ? "Review" : "Reviews"})
          </div>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {testimonials.map((rev) => (
          <div
            key={rev.id}
            className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              {/* Stars */}
              <div className="text-[#FF9500] text-sm font-bold tracking-widest">
                {"★".repeat(rev.rating || 5)}
              </div>

              {/* Quote */}
              <p className="text-[13.5px] sm:text-[14.5px] text-gray-700 leading-relaxed italic line-clamp-5">
                “{rev.message}”
              </p>
            </div>

            {/* Author */}
            <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
              {rev.profile_pic ? (
                <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 bg-gray-100 border border-gray-200">
                  <Image
                    src={getImageUrl(rev.profile_pic)}
                    alt={rev.name}
                    fill
                    unoptimized
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#00456C]/10 text-[#00456C] font-clash font-bold flex items-center justify-center shrink-0 text-sm">
                  {rev.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="space-y-0.5 min-w-0">
                <h4 className="font-clash font-bold text-xs sm:text-sm text-[#172B3A] truncate">
                  {rev.name}
                </h4>
                {rev.designation && (
                  <p className="text-[12.5px] text-gray-500 font-medium truncate">
                    {rev.designation}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
