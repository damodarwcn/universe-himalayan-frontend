import Link from "next/link";
import { MapPin, Clock, Mountain, Star, ChevronRight, Compass } from "lucide-react";
import { TripDetail } from "@/lib/server-api";

interface TripHeaderProps {
  trip: TripDetail;
}

export function TripBreadcrumb({ trip }: TripHeaderProps) {
  const regionName = trip.destination?.name || "Himalayan Region";

  return (
    <nav className="flex items-center gap-2 text-xs font-saira text-gray-500 overflow-x-auto pb-1">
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
  const duration = trip.facts?.duration || "12 Days";
  const maxAltitude = trip.facts?.max_altitude || trip.max_altitude || 4130;
  const difficulty = trip.facts?.difficulty || "Moderate";
  const regionName = trip.destination?.name || "Himalayan Region";

  const testimonials = trip.testimonials || [];
  const reviewCount = testimonials.length;
  const totalRating = testimonials.reduce((acc, t) => acc + (t.rating || 5), 0);
  const avgRating = reviewCount > 0 ? (totalRating / reviewCount).toFixed(1) : null;

  return (
    <div className="space-y-3 font-saira">
      <div className="flex flex-wrap items-center gap-2.5">
        {trip.ribbon_text && (
          <span className="px-3 py-1 rounded-full bg-[#E8F8EE] text-[#2FA855] text-xs font-bold uppercase tracking-wider">
            {trip.ribbon_text}
          </span>
        )}
        {trip.trip_code && (
          <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-600 text-xs font-semibold">
            Code: {trip.trip_code}
          </span>
        )}
        {reviewCount > 0 && avgRating && (
          <a
            href="#reviews"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF9500] hover:text-[#E08500] transition-colors"
          >
            <Star className="w-3.5 h-3.5 fill-[#FF9500]" />
            <span>{avgRating} / 5</span>
            <span className="text-gray-400 font-normal">
              ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
            </span>
          </a>
        )}
      </div>

      <h1 className="font-clash font-semibold text-2xl sm:text-3xl lg:text-[36px] text-[#172B3A] leading-tight tracking-tight">
        {trip.title}
      </h1>

      {/* Quick Highlights Summary Badges */}
      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-700 pt-1">
        <div className="flex items-center gap-1.5 font-medium">
          <MapPin className="w-4 h-4 text-[#00456C]" />
          <span>{regionName}, Nepal</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
        <div className="flex items-center gap-1.5 font-medium">
          <Clock className="w-4 h-4 text-[#32A85A]" />
          <span>{duration}</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
        <div className="flex items-center gap-1.5 font-medium">
          <Mountain className="w-4 h-4 text-[#00456C]" />
          <span>Max Alt: {maxAltitude} m</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
        <div className="flex items-center gap-1.5 font-medium">
          <Compass className="w-4 h-4 text-[#F05A22]" />
          <span>Grade: {difficulty}</span>
        </div>
      </div>
    </div>
  );
}

// Backward compatibility alias if needed
export const TripHeader = TripTitleSection;
