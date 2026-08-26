"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { TripDetail, SiteSettings } from "@/lib/server-api";
import { api } from "@/lib/api";
import { TripGallery } from "@/components/trip/trip-gallery";
import { TripBreadcrumb, TripTitleSection } from "@/components/trip/trip-header";
import { TripDetailContent } from "@/components/trip/trip-detail-content";
import { TripSimilarTrips } from "@/components/trip/trip-similar-trips";
import { TripStickyNav } from "@/components/trip/trip-sticky-nav";
import { Loader2 } from "lucide-react";

interface TripDetailClientProps {
  initialTrip: TripDetail | null;
  initialSettings: SiteSettings;
  slug: string;
}

export function TripDetailClient({ initialTrip, initialSettings, slug }: TripDetailClientProps) {
  const [trip, setTrip] = useState<TripDetail | null>(initialTrip);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [loading, setLoading] = useState<boolean>(!initialTrip);
  const [hasCheckedClient, setHasCheckedClient] = useState<boolean>(!!initialTrip);

  useEffect(() => {
    if (!initialTrip) {
      setLoading(true);
      Promise.allSettled([
        api.get<TripDetail>(`/trips/${slug}`),
        api.get<Record<string, unknown>>("/settings/public"),
      ]).then(([tripRes, setRes]) => {
        if (tripRes.status === "fulfilled" && tripRes.value.data) {
          const rawTrip = tripRes.value.data;
          setTrip(rawTrip);
        } else {
          setTrip(null);
        }

        if (setRes.status === "fulfilled" && setRes.value.data && typeof setRes.value.data === "object") {
          const settingsMap: SiteSettings = {};
          Object.entries(setRes.value.data).forEach(([k, v]) => {
            if (v && typeof v === "object" && !Array.isArray(v)) {
              if ("value" in v) {
                settingsMap[k] = String((v as { value: unknown }).value ?? "");
              } else {
                Object.entries(v as Record<string, unknown>).forEach(([subK, subV]) => {
                  if (subV && typeof subV === "object" && "value" in subV) {
                    settingsMap[subK] = String((subV as { value: unknown }).value ?? "");
                  } else if (subV !== null && subV !== undefined) {
                    settingsMap[subK] = String(subV);
                  }
                });
              }
            } else if (v !== null && v !== undefined) {
              settingsMap[k] = String(v);
            }
          });
          setSettings(settingsMap);
        }

        setLoading(false);
        setHasCheckedClient(true);
      });
    }
  }, [initialTrip, slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#32A85A]" />
        <p className="text-sm font-poppins text-gray-500 font-medium">Loading adventure details...</p>
      </div>
    );
  }

  if (!trip && hasCheckedClient) {
    notFound();
  }

  if (!trip) {
    return null;
  }

  const activeTrip: TripDetail = {
    ...trip,
    default_price: Number(trip.default_price) || 0,
    discount: Number(trip.discount) || 0,
    servicesInclude: trip.servicesInclude || trip.services_include,
    servicesExclude: trip.servicesExclude || trip.services_exclude,
    similarTrips: trip.similarTrips || trip.similar_trips,
    teamMembers: trip.teamMembers || trip.team_members,
  };

  return (
    <>
      <TripStickyNav trip={activeTrip} />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-2">
        <TripGallery
          images={activeTrip.images}
          featuredImage={activeTrip.featured_image}
          title={activeTrip.title}
        />
        <TripBreadcrumb trip={activeTrip} />
        <TripTitleSection trip={activeTrip} />
        <TripDetailContent trip={activeTrip} settings={settings} />
        <TripSimilarTrips similarTrips={activeTrip.similarTrips} />
      </main>
    </>
  );
}
