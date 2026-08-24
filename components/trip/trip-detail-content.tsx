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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
      {/* Main Left Column (8 Columns) */}
      <div className="lg:col-span-8 space-y-10 min-w-0">
        {/* 1. Short Description */}
        {trip.short_description && (
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed font-saira">
            {trip.short_description}
          </p>
        )}

        {/* 2. Key Facts Grid */}
        <TripFactsGrid facts={trip.facts} defaultPrice={trip.default_price} />

        {/* 3. Overview, More Overview, Briefing, Highlights */}
        <TripOverviewSection
          shortDescription={trip.short_description}
          tripOverview={trip.trip_overview}
          moreOverview={trip.more_overview}
          tripBriefing={trip.trip_briefing}
          highlights={trip.highlights}
        />

        {/* 4. Detailed Daily Itineraries */}
        <TripItineraryAccordion
          itineraries={trip.itineraries}
          itineraryNote={trip.itinerary_note}
        />

        {/* 5. Map & Video */}
        <TripMapVideo
          mapImage={trip.map_image}
          mapUrl={trip.map_url}
          ytVideoUrl={trip.yt_vdo_url}
          tripTitle={trip.title}
        />

        {/* 6. Cost Includes & Excludes */}
        <TripCostTable
          servicesInclude={trip.servicesInclude || trip.services_include}
          servicesExclude={trip.servicesExclude || trip.services_exclude}
        />

        {/* 7. Fixed Departures (List & Calendar Views) */}
        <TripFixedDepartures
          trip={trip}
          departures={trip.departures}
          settings={settings}
        />

        {/* 8. Interactive Add-ons (1 Column) */}
        <TripAddons
          addons={trip.addons}
          selectedAddonIds={selectedAddonIds}
          onToggleAddon={toggleAddon}
        />

        {/* 9. Essential Information */}
        <TripEssentialInfo essentials={trip.essentials} />

        {/* 10. Recommended Equipment & Packing List (2 Columns) */}
        <TripEquipment equipments={trip.equipments} />

        {/* 11. FAQs */}
        <TripFaqs faqs={trip.faqs} />

        {/* 12. Traveler Reviews */}
        <TripReviews
          testimonials={trip.testimonials}
          tripTitle={trip.title}
        />
      </div>

      {/* Right Sidebar (4 Columns - Sticky) */}
      <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
        {/* 1. Dynamic Price Booking Card with Addons */}
        <TripBookingCard trip={trip} selectedAddons={selectedAddons} />

        {/* 2. Talk to Expert Card */}
        <TripTalkExpert
          settings={settings}
          expertName="Ramchandra Jirel"
          expertRole="MANAGEMENT TEAM"
          expertPhone="+977 984-4555766"
        />
      </aside>
    </div>
  );
}
