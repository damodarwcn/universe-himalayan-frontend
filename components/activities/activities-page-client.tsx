"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ActivityPreferenceItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { Compass, ArrowRight } from "lucide-react";

interface ActivitiesPageClientProps {
  initialActivities: ActivityPreferenceItem[];
}

export function ActivitiesPageClient({ initialActivities }: ActivitiesPageClientProps) {
  const [activities, setActivities] = useState<ActivityPreferenceItem[]>(initialActivities);

  useEffect(() => {
    if (!initialActivities || initialActivities.length === 0) {
      api
        .get<ActivityPreferenceItem[]>("/activity-preferences/active?per_page=100")
        .then((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : (res.data as { data?: ActivityPreferenceItem[] })?.data || [];
          if (list.length > 0) setActivities(list);
        })
        .catch((err) => console.error("Client fetch error activities:", err));
    }
  }, [initialActivities]);

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
      {activities.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
          {activities.map((activity) => {
            const bgImg = getImageUrl(
              activity.image ||
                "https://images.unsplash.com/photo-1501554728187-ce583db33af7?auto=format&fit=crop&w=800&q=80"
            );

            return (
              <div
                key={activity.id}
                className="group relative h-[360px] sm:h-[420px] rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 border border-[#E1EFF9] flex flex-col justify-end"
              >
                {/* Background Image */}
                <Image
                  src={bgImg}
                  alt={activity.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#021828]/95 via-[#021828]/45 to-transparent z-10" />

                {/* Card Content */}
                <div className="relative z-20 p-6 sm:p-8 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#32A85A]/90 text-white text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                      <Compass className="w-3 h-3" />
                      <span>Activity</span>
                    </span>
                    {activity.trips_count !== undefined && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-xs">
                        {activity.trips_count} {activity.trips_count === 1 ? "Trek" : "Treks"}
                      </span>
                    )}
                  </div>

                  <h2 className="font-clash font-bold text-2xl sm:text-3xl text-white">
                    {activity.name}
                  </h2>

                  {activity.description && (
                    <p className="text-sm text-white/85 line-clamp-2 leading-relaxed font-normal">
                      {activity.description
                        .replace(/<[^>]*>?/gm, "")
                        .replace(/&nbsp;/g, " ")
                        .trim()}
                    </p>
                  )}

                  <div className="pt-2">
                    <Link
                      href={`/activities/${activity.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-gray-100 text-[#073B63] font-poppins font-bold text-xs uppercase tracking-wider transition-colors shadow-md group-hover:translate-x-1 duration-200"
                    >
                      <span>Explore Trips</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-24 space-y-4">
          <p className="text-lg text-gray-500 font-medium">Loading Himalayan activities...</p>
        </div>
      )}
    </main>
  );
}
