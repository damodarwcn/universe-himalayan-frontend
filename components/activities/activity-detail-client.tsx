"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ActivityPreferenceItem, TripItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { useWishlistContext } from "@/lib/wishlist-context";
import {
  Calendar,
  Mountain,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Compass,
  Loader2,
  Heart,
  Gauge,
  Sparkles,
} from "lucide-react";

type ActivityWithTrips = ActivityPreferenceItem & { trips?: TripItem[] };

interface ActivityDetailClientProps {
  initialActivity: ActivityWithTrips | null;
  slug: string;
}

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ").trim();
}

export function ActivityDetailClient({ initialActivity, slug }: ActivityDetailClientProps) {
  const [activity, setActivity] = useState<ActivityWithTrips | null>(initialActivity);
  const [loading, setLoading] = useState<boolean>(!initialActivity);
  const [hasCheckedClient, setHasCheckedClient] = useState<boolean>(!!initialActivity);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const { toggle, has, hydrated } = useWishlistContext();

  useEffect(() => {
    if (!initialActivity || !initialActivity.trips || initialActivity.trips.length === 0) {
      if (!initialActivity) setLoading(true);
      Promise.all([
        initialActivity
          ? Promise.resolve({ data: initialActivity })
          : api.get<ActivityWithTrips>(`/activity-preferences/slug/${slug}`),
        api
          .get<TripItem[]>(`/trips/active?per_page=100&activity=${encodeURIComponent(slug)}`)
          .catch(() => null),
      ])
        .then(([actRes, tripsRes]) => {
          const act = (actRes?.data || initialActivity || null) as ActivityWithTrips | null;
          if (!act) {
            setActivity(null);
          } else {
            const rawTrips = tripsRes?.data;
            const allTrips: TripItem[] = Array.isArray(rawTrips)
              ? rawTrips
              : ((rawTrips as { data?: TripItem[] } | undefined)?.data ?? []);

            const slugLower = slug.toLowerCase();
            const filteredTrips = allTrips.filter((trip) => {
              const prefs = trip.activity_preferences || (trip as any).activityPreferences || [];
              return prefs.some(
                (a: any) =>
                  a.slug?.toLowerCase() === slugLower ||
                  String(a.id) === slug ||
                  a.name?.toLowerCase() === slugLower
              );
            });

            const resolvedTrips =
              filteredTrips.length > 0
                ? filteredTrips
                : allTrips.length > 0
                ? allTrips
                : act.trips || [];
            act.trips = resolvedTrips;
            setActivity({ ...act, trips: resolvedTrips });
          }
          setLoading(false);
          setHasCheckedClient(true);
        })
        .catch((err) => {
          console.error("Client activity fetch error:", err);
          if (!initialActivity) setActivity(null);
          setLoading(false);
          setHasCheckedClient(true);
        });
    }
  }, [initialActivity, slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#32A85A]" />
        <p className="text-sm font-poppins text-gray-500 font-medium">Loading activity...</p>
      </div>
    );
  }

  if (!activity && hasCheckedClient) {
    notFound();
  }

  if (!activity) return null;

  const bgImg = getImageUrl(activity.image || "");
  const trips = activity.trips || [];
  const cleanDesc = stripHtml(activity.description || activity.seo_description || "");
  const isHtml = activity.description ? /<[a-z][\s\S]*>/i.test(activity.description) : false;

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Hero Header */}
      <section className="relative w-full min-h-[340px] sm:min-h-[420px] flex items-center justify-center overflow-hidden bg-[#073B63] py-16">
        {bgImg ? (
          <Image
            src={bgImg}
            alt={activity.name}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#022A48] via-[#073B63] to-[#136CA7]" />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(2, 24, 40, 0.3) 0%, rgba(7, 59, 99, 0.55) 100%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 text-center text-white space-y-4 z-10">
          <div className="inline-flex items-center gap-1.5 text-xs text-white/80 font-medium bg-black/25 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-xs">
            <Link href="/" className="hover:text-emerald-300 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/activities" className="hover:text-emerald-300 transition-colors">
              Activities
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-emerald-300">{activity.name}</span>
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#32A85A]/90 text-white text-xs font-semibold uppercase tracking-wider shadow-xs">
              <Compass className="w-3.5 h-3.5" />
              <span>Nepal</span>
            </span>
            <h1 className="font-clash font-bold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight drop-shadow-xs">
              {activity.name}
            </h1>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10 sm:space-y-12">
        {cleanDesc.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#32A85A]/10 text-[#32A85A] text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>About {activity.name}</span>
              </div>

              <h2 className="font-clash font-bold text-2xl sm:text-3xl text-[#172B3A]">
                Experience & Explore {activity.name}
              </h2>

              <div className="space-y-2">
                <div
                  className={`relative transition-all duration-300 ${
                    cleanDesc.length > 220 && !isExpanded
                      ? "max-h-[155px] overflow-hidden"
                      : "max-h-none"
                  }`}
                >
                  {isHtml && activity.description ? (
                    <div
                      dangerouslySetInnerHTML={{ __html: activity.description }}
                      className="prose prose-slate max-w-none text-sm sm:text-base text-[#465B6C] leading-relaxed"
                    />
                  ) : (
                    <p className="text-sm sm:text-base text-[#465B6C] leading-relaxed whitespace-pre-line">
                      {cleanDesc}
                    </p>
                  )}

                  {cleanDesc.length > 220 && !isExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#F2FAFF] to-transparent pointer-events-none" />
                  )}
                </div>

                {cleanDesc.length > 220 && (
                  <button
                    type="button"
                    onClick={() => setIsExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#136CA7] hover:text-[#073B63] transition-colors pt-1 cursor-pointer focus:outline-hidden group/btn"
                  >
                    <span>{isExpanded ? "Read Less" : "Read More"}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isExpanded ? "rotate-180" : "group-hover/btn:translate-y-0.5"
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-[#DCE9F2] p-5 sm:p-6 space-y-4 shadow-xs">
              <h3 className="font-clash font-bold text-base text-[#173B50] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#32A85A]" />
                <span>Activity Highlights</span>
              </h3>

              <div className="space-y-3 text-xs sm:text-sm text-[#465B6C]">
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                  <span className="text-gray-500">Activity</span>
                  <span className="font-semibold text-[#173B50]">{activity.name}</span>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                  <span className="text-gray-500">Country</span>
                  <span className="font-semibold text-[#173B50]">Nepal</span>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                  <span className="text-gray-500">Available Packages</span>
                  <span className="font-semibold text-[#32A85A]">{trips.length} Itineraries</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Best Season</span>
                  <span className="font-semibold text-[#173B50]">Spring & Autumn</span>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200/80 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#32A85A]/10 text-[#32A85A] text-xs font-semibold uppercase tracking-wider mb-2">
                <Compass className="w-3.5 h-3.5" />
                <span>Available Itineraries</span>
              </div>
              <h2 className="font-clash font-bold text-2xl sm:text-3xl text-[#172B3A]">
                {activity.name} Trips ({trips.length})
              </h2>
            </div>

            <Link
              href={`/trips/activity/${activity.slug}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#136CA7] hover:text-[#073B63] transition-colors"
            >
              <span>Browse all {activity.name.toLowerCase()} trips</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {trips.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {trips.map((trip) => {
                const duration = trip.facts?.duration;
                const difficulty = trip.facts?.difficulty;
                const originalPrice = Number(trip.default_price) || 0;
                const discount = Number(trip.discount) || 0;
                const finalPrice = discount > 0 ? originalPrice - discount : originalPrice;
                const tripImg = getImageUrl(trip.featured_image || "");
                const cleanTripDesc = stripHtml(trip.short_description || "");

                return (
                  <div
                    key={trip.id}
                    className="bg-white rounded-2xl border border-[#E5EEF5] shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group h-full relative"
                  >
                    <div className="relative w-full h-[230px] overflow-hidden bg-gray-100">
                      {tripImg ? (
                        <Image
                          src={tripImg}
                          alt={trip.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#073B63] to-[#136CA7]" />
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggle(trip.id);
                        }}
                        aria-label={
                          hydrated && has(trip.id) ? "Remove from favorites" : "Add to favorites"
                        }
                        className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors z-10 ${
                          hydrated && has(trip.id)
                            ? "bg-red-500 text-white hover:bg-red-600"
                            : "bg-white/90 hover:bg-white text-gray-700 hover:text-red-500"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${hydrated && has(trip.id) ? "fill-white" : ""}`} />
                      </button>
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2.5">
                        <Link href={`/trips/${trip.slug}`}>
                          <h3 className="font-poppins font-bold text-lg sm:text-xl text-[#173B50] group-hover:text-[#136CA7] transition-colors leading-snug line-clamp-2">
                            {trip.title}
                          </h3>
                        </Link>

                        {cleanTripDesc && (
                          <p className="text-sm text-[#4E6375] line-clamp-3 leading-relaxed font-normal">
                            {cleanTripDesc}
                          </p>
                        )}

                        {(duration || difficulty) && (
                          <div className="flex items-center gap-4 text-xs text-[#404040] font-medium pt-2.5 border-t border-gray-100">
                            {duration && (
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-[#32A85A]" />
                                <span>{duration}</span>
                              </div>
                            )}
                            {difficulty && (
                              <div className="flex items-center gap-1">
                                <Gauge className="w-3.5 h-3.5 text-[#136CA7]" />
                                <span>{difficulty}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="pt-3.5 border-t border-gray-100 flex items-center justify-between">
                        {originalPrice > 0 ? (
                          <div>
                            {discount > 0 && (
                              <span className="text-xs text-gray-400 line-through block font-poppins">
                                USD {originalPrice.toLocaleString()}
                              </span>
                            )}
                            <span className="text-lg font-bold text-[#173B50] font-poppins">
                              USD {finalPrice.toLocaleString()}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500 italic">Price on request</span>
                        )}

                        <Link
                          href={`/trips/${trip.slug}`}
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#073B63] hover:bg-[#136CA7] text-white text-xs font-semibold transition-colors shadow-xs"
                        >
                          <span>View Trip</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4 shadow-xs">
              <Mountain className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-xl font-bold text-gray-800">
                No trips currently listed under {activity.name}
              </h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                We are currently curating new itineraries for this activity. Explore our full
                catalog or contact us for a custom adventure.
              </p>
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#32A85A] text-white font-semibold text-sm hover:bg-[#288849] transition-colors shadow-xs"
              >
                Browse All Trips
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
