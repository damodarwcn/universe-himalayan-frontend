"use client";

import { useState } from "react";
import { TripDetail, TripAddonItem, SiteSettings } from "@/lib/server-api";
import { TripFactsGrid } from "@/components/trip/trip-facts-grid";
import { TripOverviewSection } from "@/components/trip/trip-overview-section";
import { TripItineraryAccordion } from "@/components/trip/trip-itinerary-accordion";
import { TripMapVideo } from "@/components/trip/trip-map-video";
import { TripCostTable } from "@/components/trip/trip-cost-table";
import { TripAddons } from "@/components/trip/trip-addons";
import { TripFixedDepartures } from "@/components/trip/trip-fixed-departures";
import { TripEssentialInfo } from "@/components/trip/trip-essential-info";
import { TripEquipment } from "@/components/trip/trip-equipment";
import { TripFaqs } from "@/components/trip/trip-faqs";
import { TripReviews } from "@/components/trip/trip-reviews";
import { TripBookingCard } from "@/components/trip/trip-booking-card";
import { TripTalkExpert } from "@/components/trip/trip-talk-expert";

interface TripDetailContentProps {
  trip: TripDetail;
  settings?: SiteSettings;
}

export function TripDetailContent({ trip, settings }: TripDetailContentProps) {
  const [selectedAddons, setSelectedAddons] = useState<TripAddonItem[]>([]);

  const toggleAddon = (addon: TripAddonItem) => {
    const addonId = addon.id;
    setSelectedAddons((prev) => {
      const exists = prev.some((a) => (a.id ? a.id === addonId : a.name === addon.name));
      if (exists) {
        return prev.filter((a) => (a.id ? a.id !== addonId : a.name !== addon.name));
      } else {
        return [...prev, addon];
      }
    });
  };

  const selectedAddonIds = selectedAddons.map((a, idx) => a.id || idx + 1);

  // Check if TripFactsGrid has meaningful data
  const hasFacts = Boolean(
    trip.facts && (
      trip.facts.duration ||
      trip.facts.max_altitude ||
      trip.facts.difficulty ||
      trip.facts.group_size ||
      trip.facts.best_season ||
      trip.facts.accommodation ||
      trip.facts.meal ||
      trip.facts.start_point ||
      trip.facts.end_point
    )
  );

  // Helper: strip HTML and check for visible text
  const hasVisibleContent = (html?: string) => {
    if (!html) return false;
    return html.replace(/<[^>]*>/g, "").trim().length > 0;
  };

  // Data checks for each section — only include if data exists
  const hasOverviewText =
    hasVisibleContent(trip.trip_overview) || hasVisibleContent(trip.more_overview);
  const hasHighlights = trip.highlights && trip.highlights.length > 0;
  const hasBriefing = hasVisibleContent(trip.trip_briefing);
  const hasItinerary = trip.itineraries && trip.itineraries.length > 0;
  const hasMapOrVideo = Boolean(trip.map_image || trip.map_url || trip.yt_vdo_url ||
    (trip.itineraries && trip.itineraries.some((item) => item.latitude && item.longitude)));
  const includes = trip.servicesInclude || trip.services_include || [];
  const excludes = trip.servicesExclude || trip.services_exclude || [];
  const hasCost = includes.length > 0 || excludes.length > 0;
  const hasDepartures = trip.departures && trip.departures.length > 0;
  const hasAddons = trip.addons && trip.addons.length > 0;
  const hasEssentials = trip.essentials && trip.essentials.length > 0;
  const hasEquipment = trip.equipments && trip.equipments.length > 0;
  const hasFaqs = trip.faqs && trip.faqs.length > 0;
  const hasReviews = trip.testimonials && trip.testimonials.length > 0;

  // Build sections — only add if data exists, each with its own background class
  type SectionEntry = { bg: string; px?: string; content: React.ReactNode };
  const sections: SectionEntry[] = [];
  const ALT = "bg-[#EFF6F3] rounded-2xl";
  const WHITE = "";

  if (trip.short_description) {
    sections.push({
      bg: WHITE,
      px: "px-2",
      content: (
        <p className="text-sm sm:text-[15px] text-gray-700 leading-relaxed font-poppins">
          {trip.short_description}
        </p>
      ),
    });
  }

  if (hasFacts) {
    sections.push({
      bg: "bg-[#E8F5EE] rounded-2xl border border-[#C5E8D4]",
      content: <TripFactsGrid facts={trip.facts} defaultPrice={trip.default_price} />,
    });
  }

  // 3. Trip Overview — separate section (no background)
  if (hasOverviewText) {
    sections.push({
      bg: WHITE,
      content: (
        <TripOverviewSection
          tripOverview={trip.trip_overview}
          moreOverview={trip.more_overview}
        />
      ),
    });
  }

  // 4. Key Highlights — separate section
  if (hasHighlights) {
    sections.push({
      bg: ALT,
      content: (
        <TripOverviewSection highlights={trip.highlights} />
      ),
    });
  }

  // 5. Trip Briefing — separate section
  if (hasBriefing) {
    sections.push({
      bg: WHITE,
      content: (
        <TripOverviewSection tripBriefing={trip.trip_briefing} />
      ),
    });
  }

  if (hasItinerary) {
    sections.push({
      bg: WHITE,
      content: (
        <TripItineraryAccordion
          itineraries={trip.itineraries}
          itineraryNote={trip.itinerary_note}
        />
      ),
    });
  }

  if (hasMapOrVideo) {
    sections.push({
      bg: ALT,
      content: (
        <TripMapVideo
          mapImage={trip.map_image}
          mapUrl={trip.map_url}
          ytVideoUrl={trip.yt_vdo_url}
          tripTitle={trip.title}
          itineraries={trip.itineraries}
        />
      ),
    });
  }

  if (hasCost) {
    sections.push({
      bg: WHITE,
      content: (
        <TripCostTable
          servicesInclude={trip.servicesInclude || trip.services_include}
          servicesExclude={trip.servicesExclude || trip.services_exclude}
        />
      ),
    });
  }

  if (hasDepartures) {
    sections.push({
      bg: ALT,
      content: (
        <TripFixedDepartures
          trip={trip}
          departures={trip.departures}
          settings={settings}
        />
      ),
    });
  }

  if (hasAddons) {
    sections.push({
      bg: WHITE,
      content: (
        <TripAddons
          addons={trip.addons}
          selectedAddonIds={selectedAddonIds}
          onToggleAddon={toggleAddon}
        />
      ),
    });
  }

  if (hasEssentials) {
    sections.push({
      bg: ALT,
      content: <TripEssentialInfo essentials={trip.essentials} />,
    });
  }

  if (hasEquipment) {
    sections.push({
      bg: WHITE,
      content: <TripEquipment equipments={trip.equipments} />,
    });
  }

  if (hasFaqs) {
    sections.push({
      bg: ALT,
      content: <TripFaqs faqs={trip.faqs} />,
    });
  }

  if (hasReviews) {
    sections.push({
      bg: WHITE,
      content: <TripReviews testimonials={trip.testimonials} tripTitle={trip.title} />,
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
      {/* Main Left Column (8 Columns) */}
      <div className="lg:col-span-8 space-y-0 min-w-0 text-[13px]">
        {sections.map((section, idx) => (
          <div key={idx} className={`${section.bg} py-6 ${section.px || "px-6"} ${idx < sections.length - 1 ? "mb-5" : ""}`}>
            {section.content}
          </div>
        ))}
      </div>

      {/* Right Sidebar (4 Columns - Sticky) */}
      <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
        {/* 1. Dynamic Price Booking Card with Addons */}
        <TripBookingCard trip={trip} selectedAddons={selectedAddons} />

        {/* 2. Talk to Expert Card */}
        <TripTalkExpert
          settings={settings}
          teamMembers={trip.teamMembers || trip.team_members}
          tripTitle={trip.title}
        />
      </aside>
    </div>
  );
}
