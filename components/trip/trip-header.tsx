import Link from "next/link";
import { MapPin, Clock, Mountain, Star, ChevronRight, Compass } from "lucide-react";
import { TripDetail } from "@/lib/server-api";

interface TripHeaderProps {
  trip: TripDetail;
}

export function TripBreadcrumb({ trip }: TripHeaderProps) {
  const regionName = trip.destination?.name || "Himalayan Region";

  return (
    <nav className="flex items-center gap-2 text-[13.5px] font-poppins text-gray-500 overflow-x-auto pb-1">
      <Link href="/" className="hover:text-[#32A85A] transition-colors shrink-0">
        Home
      </Link>
      <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <Link href="/trips" className="hover:text-[#32A85A] transition-colors shrink-0">
        Trips
      </Link>
      <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <Link href={`/destinations/${trip.destination?.slug || ""}`} className="hover:text-[#32A85A] transition-colors shrink-0">
        {regionName}
      </Link>
      <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <span className="text-gray-800 font-semibold truncate max-w-xs">{trip.title}</span>
    </nav>
  );
}

export function TripTitleSection({ trip }: TripHeaderProps) {
  const testimonials = trip.testimonials || [];
  const reviewCount = testimonials.length;
  const totalRating = testimonials.reduce((acc, t) => acc + (t.rating || 5), 0);
  const avgRating = reviewCount > 0 ? (totalRating / reviewCount).toFixed(1) : null;

  return (
    <div className="space-y-2 font-poppins">
      <h1 className="font-clash font-semibold text-2xl sm:text-3xl lg:text-[36px] text-[#172B3A] leading-tight tracking-tight">
        {trip.title}
      </h1>

      {/* Review below title */}
      {reviewCount > 0 && avgRating && (
        <div className="flex items-center">
          <a
            href="#reviews"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#FF9500] hover:text-[#E08500] transition-colors"
          >
            <Star className="w-3.5 h-3.5 fill-[#FF9500]" />
            <span>{avgRating} / 5</span>
            <span className="text-gray-400 font-normal">
              ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
            </span>
          </a>
        </div>
      )}

      {/* Short Description */}
      {trip.short_description && (
        <p className="text-sm sm:text-[15px] text-gray-700 leading-relaxed font-poppins pt-0.5">
          {trip.short_description}
        </p>
      )}
    </div>
  );
}

// Backward compatibility alias if needed
export const TripHeader = TripTitleSection;
