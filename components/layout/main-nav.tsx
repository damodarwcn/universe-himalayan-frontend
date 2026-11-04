"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MenuItemData, SiteSettings, ActivityPreferenceItem, DestinationItem, TripItem } from "@/lib/server-api";
import { ChevronDown, Heart, Search, Menu as MenuIcon, X, Mountain, ChevronRight, Loader2, MapPin, Compass, ArrowRight, Calendar } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { useWishlistContext } from "@/lib/wishlist-context";
import { api } from "@/lib/api";

interface MainNavProps {
  menuItems: MenuItemData[];
  settings: SiteSettings;
}

const DEFAULT_MENU_ITEMS: MenuItemData[] = [
  { id: 1, label: "Treks", url: "/trips/type/treks" },
  { id: 2, label: "Tours", url: "/trips/type/tours" },
  { id: 3, label: "Expeditions", url: "/trips/type/expeditions" },
  { id: 4, label: "Climbing", url: "/trips/type/climbing" },
  { id: 5, label: "Travel Guide", url: "/blogs" },
  { id: 6, label: "Contact Us", url: "/contact" },
];

/* ── Menu URL normaliser: converts legacy query links to path routes ── */
function normalizeMenuUrl(url?: string | null): string {
  if (!url || url === "#") return "#";
  try {
    const parsed = new URL(url, "https://placeholder.local");
    if (parsed.pathname === "/trips" || parsed.pathname.endsWith("/trips")) {
      const destination = parsed.searchParams.get("destination");
      if (destination) return `/destinations/${destination}`;
      const type = parsed.searchParams.get("type");
      if (type) return `/trips/type/${type}`;
      const activity = parsed.searchParams.get("activity");
      if (activity) return `/activities/${activity}`;
    }
  } catch {
    /* keep original url */
  }
  return url;
}

/* ── Mega Menu Dropdown ── */
function MegaMenuDropdown({
  item,
  allActivities,
  allDestinations,
  isOpen,
  onMouseEnter,
  onMouseLeave,
  onClose,
}: {
  item: MenuItemData;
  allActivities: ActivityPreferenceItem[];
  allDestinations: DestinationItem[];
  isOpen: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
}) {
  const isActivityList = item.mega_config?.mega_type === "activities";
  const isSpecificTrips =
    item.mega_config?.mega_type === "trips" ||
    ((item.mega_config?.trip_ids?.length || 0) > 0 &&
      !(item.mega_config?.activity_preference_ids?.length) &&
      !(item.mega_config?.destination_ids?.length));
  const tripIds = item.mega_config?.trip_ids || [];

  const activityIds = item.mega_config?.activity_preference_ids || [];
  const destinationIds = item.mega_config?.destination_ids || [];
  const activities = allActivities.filter((a) => activityIds.includes(a.id));
  const destinations = allDestinations.filter((d) => destinationIds.includes(d.id));

  const hasActivities = activities.length > 0;
  const hasDestinations = destinations.length > 0;

  // Tab state: "activities" or "destinations" (for Categories mode)
  const [activeTab, setActiveTab] = useState<"activities" | "destinations">(
    hasActivities ? "activities" : "destinations"
  );

  // Currently selected item in left column (for Categories mode)
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);

  // Fetch for Type 2: Specific Trips (loads only added trips)
  useEffect(() => {
    if (!isSpecificTrips) return;
    if (tripIds.length === 0) {
      setTrips([]);
      return;
    }
    setLoadingTrips(true);
    api
      .get<TripItem[]>("/trips/search", { ids: tripIds.join(","), per_page: 9 })
      .then((res) => {
        const data = res.data;
        const list = Array.isArray(data) ? data : [];
        setTrips(list);
      })
      .catch(() => setTrips([]))
      .finally(() => setLoadingTrips(false));
  }, [isSpecificTrips, tripIds.join(",")]);

  // Auto-select first item when tab changes (for Categories mode)
  useEffect(() => {
    if (isSpecificTrips || isActivityList) return;
    const list = activeTab === "activities" ? activities : destinations;
    if (list.length > 0) {
      setSelectedId(list[0].id);
    } else {
      setSelectedId(null);
    }
  }, [isSpecificTrips, activeTab, activities.length, destinations.length]);

  // Fetch trips when selected category item changes (for Categories mode)
  useEffect(() => {
    if (isSpecificTrips || isActivityList) return;
    if (!selectedId) {
      setTrips([]);
      return;
    }
    setLoadingTrips(true);

    const params: Record<string, string | number | undefined> = { per_page: 9 };
    if (activeTab === "activities") {
      params.activity_preference_id = selectedId;
    } else {
      params.destination_id = selectedId;
    }

    api
      .get<TripItem[]>("/trips/search", params)
      .then((res) => {
        const data = res.data;
        const list = Array.isArray(data) ? data : [];
        setTrips(list);
      })
      .catch(() => setTrips([]))
      .finally(() => setLoadingTrips(false));
  }, [isSpecificTrips, selectedId, activeTab]);

  // Get view-all link (for Categories mode)
  const getViewAllLink = () => {
    if (activeTab === "activities" && selectedId) {
      const act = activities.find((a) => a.id === selectedId);
      return act ? `/activities/${act.slug}` : "/trips";
    }
    if (activeTab === "destinations" && selectedId) {
      const dest = destinations.find((d) => d.id === selectedId);
      return dest ? `/destinations/${dest.slug}` : "#";
    }
    return "#";
  };

  const getViewAllLabel = () => {
    if (activeTab === "activities") {
      const act = activities.find((a) => a.id === selectedId);
      return `View All ${act?.name || ""} Trips`;
    }
    const dest = destinations.find((d) => d.id === selectedId);
    return `View All ${dest?.name || ""} Trips`;
  };

  // Don't render if nothing to show or if not open
  if (!isOpen) return null;
  if (isActivityList && activityIds.length === 0) return null;
  if (!isActivityList && !isSpecificTrips && !hasActivities && !hasDestinations) return null;
  if (isSpecificTrips && tripIds.length === 0) return null;

  /* ── Render Type 3: Activity Preferences Mega Menu (direct links) ── */
  if (isActivityList) {
    return (
      <div
        className="absolute left-3 sm:left-6 lg:left-8 right-3 sm:right-6 lg:right-8 top-full z-50 pt-2 animate-in fade-in-50 zoom-in-98 duration-150"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {/* Invisible hover bridge */}
        <div className="absolute -top-3 left-0 right-0 h-4 bg-transparent" />
        <div className="w-full flex flex-col bg-white border border-gray-100 shadow-2xl rounded-[4px] overflow-hidden p-5">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#32A85A] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">{item.label}</h3>
                <p className="text-xs text-gray-500">Browse adventures by activity</p>
              </div>
            </div>
            <Link
              href={item.url && item.url !== "#" ? normalizeMenuUrl(item.url) : "/activities"}
              onClick={onClose}
              className="text-[13px] font-semibold text-[#32A85A] hover:text-[#288849] flex items-center gap-1 transition-colors"
            >
              <span>View All Activities</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-1.5">
              <Compass className="w-9 h-9 opacity-40" />
              <p className="text-sm">No activities found for this selection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {activities.map((act) => (
                <Link
                  key={act.id}
                  href={`/activities/${act.slug}`}
                  onClick={onClose}
                  className="group/act flex items-center gap-2.5 rounded-[4px] p-2 hover:bg-emerald-50/70 transition-colors"
                >
                  {act.image ? (
                    <img
                      src={getImageUrl(act.image)}
                      alt={act.name}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                      <Compass className="w-4 h-4 text-[#32A85A]" />
                    </div>
                  )}
                  <span className="text-[13.5px] font-semibold text-gray-800 group-hover/act:text-[#32A85A] transition-colors truncate">
                    {act.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── Render Type 2: Specific Trips Mega Menu (Only Added Trips) ── */
  if (isSpecificTrips) {
    return (
      <div
        className="absolute left-3 sm:left-6 lg:left-8 right-3 sm:right-6 lg:right-8 top-full z-50 pt-2 animate-in fade-in-50 zoom-in-98 duration-150"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {/* Invisible hover bridge */}
        <div className="absolute -top-3 left-0 right-0 h-4 bg-transparent" />
        <div className="w-full flex flex-col bg-white border border-gray-100 shadow-2xl rounded-[4px] overflow-hidden p-5 min-h-[380px] max-h-[580px]">
          {/* Header Row */}
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#32A85A] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">{item.label}</h3>
                <p className="text-xs text-gray-500">Handpicked featured packages &amp; adventures</p>
              </div>
            </div>
            <Link
              href={item.url && item.url !== "#" ? normalizeMenuUrl(item.url) : "/trips"}
              onClick={onClose}
              className="text-[13px] font-semibold text-[#32A85A] hover:text-[#288849] flex items-center gap-1 transition-colors"
            >
              <span>View All Trips</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Trips Grid */}
          <div className="flex-1 overflow-y-auto pr-1">
            {loadingTrips ? (
              <div className="flex items-center justify-center py-20 gap-2 text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin text-[#32A85A]" />
                <span className="text-sm">Loading trips...</span>
              </div>
            ) : trips.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-1.5">
                <Mountain className="w-9 h-9 opacity-40" />
                <p className="text-sm">No trips found for this selection.</p>
              </div>
            ) : (
              <div
                className={
                  trips.length <= 2
                    ? "grid grid-cols-1 sm:grid-cols-2 gap-4 xl:gap-6 max-w-2xl"
                    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 xl:gap-4"
                }
              >
                {trips.slice(0, 9).map((trip) => (
                  <Link
                    key={trip.id}
                    href={`/trips/${trip.slug}`}
                    onClick={onClose}
                    className="group/trip flex items-start gap-2.5 xl:gap-3 bg-white hover:bg-gray-50/80 transition-colors rounded-[4px] p-2"
                  >
                    {/* Left: Image */}
                    <div className="relative w-16 h-16 xl:w-18 xl:h-18 rounded-[4px] overflow-hidden bg-gray-100 shrink-0">
                      {trip.featured_image ? (
                        <img
                          src={getImageUrl(trip.featured_image)}
                          alt={trip.title}
                          className="w-full h-full object-cover group-hover/trip:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Mountain className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Right Column: Title, Destination, Price */}
                    <div className="flex-1 min-w-0 flex flex-col justify-start gap-1">
                      <h4 className="text-[13.5px] xl:text-[14.5px] font-semibold text-gray-900 leading-snug group-hover/trip:text-[#32A85A] transition-colors break-words">
                        {trip.title}
                      </h4>
                      {trip.destination?.name && (
                        <p className="text-[11.5px] text-gray-500 font-medium flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-gray-400 shrink-0" />
                          <span className="truncate">{trip.destination.name}</span>
                        </p>
                      )}
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-[12.5px] xl:text-[13.5px] font-bold text-[#32A85A]">
                          ${trip.default_price.toLocaleString()}
                        </span>
                        {trip.discount > 0 && (
                          <span className="text-[10.5px] text-gray-400 line-through font-normal">
                            ${(trip.default_price + trip.discount).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between px-1">
            <p className="text-xs text-gray-400">
              Showing {trips.length} featured {trips.length === 1 ? "package" : "packages"}
            </p>
            <Link
              href={item.url && item.url !== "#" ? normalizeMenuUrl(item.url) : "/trips"}
              onClick={onClose}
              className="text-[13px] font-semibold text-[#32A85A] hover:text-[#288849] flex items-center gap-1 transition-colors"
            >
              <span>Explore All Adventures</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Render Type 1: Categories Mega Menu ── */
  return (
    <div
      className="absolute left-3 sm:left-6 lg:left-8 right-3 sm:right-6 lg:right-8 top-full z-50 pt-2 animate-in fade-in-50 zoom-in-98 duration-150"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Invisible hover bridge */}
      <div className="absolute -top-3 left-0 right-0 h-4 bg-transparent" />
      <div className="w-full flex bg-white border border-gray-100 shadow-2xl rounded-[4px] overflow-hidden min-h-[480px]">
        {/* Left Column — Tabs + Items */}
        <div className="w-[230px] xl:w-[250px] bg-gradient-to-b from-[#F4F8FB] to-white border-r border-gray-100 shrink-0 flex flex-col">
          {/* Tabs */}
          {(hasActivities && hasDestinations) && (
            <div className="flex border-b border-gray-100">
              <button
                onClick={() => setActiveTab("activities")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                  activeTab === "activities"
                    ? "text-[#32A85A] border-b-2 border-[#32A85A] bg-white"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Activities
              </button>
              <button
                onClick={() => setActiveTab("destinations")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                  activeTab === "destinations"
                    ? "text-[#32A85A] border-b-2 border-[#32A85A] bg-white"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                Destinations
              </button>
            </div>
          )}

          {/* Single tab header if only one type */}
          {(!hasActivities || !hasDestinations) && (
            <div className="px-3 py-2.5 border-b border-gray-100">
              <p className="text-[11.5px] font-bold uppercase tracking-widest text-gray-400">
                {hasActivities ? "Activities" : "Destinations"}
              </p>
            </div>
          )}

          {/* Items List */}
          <div className="py-2 px-2 overflow-y-auto max-h-[440px]">
            {activeTab === "activities"
              ? activities.map((act) => (
                  <button
                    key={act.id}
                    onMouseEnter={() => setSelectedId(act.id)}
                    onClick={() => setSelectedId(act.id)}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14.5px] font-medium transition-colors ${
                      selectedId === act.id
                        ? "bg-[#32A85A] text-white shadow-sm"
                        : "text-gray-700 hover:bg-emerald-50 hover:text-[#32A85A]"
                    }`}
                  >
                    {act.image ? (
                      <img
                        src={getImageUrl(act.image)}
                        alt={act.name}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                        <Compass
                          className={`w-4 h-4 ${
                            selectedId === act.id ? "text-white" : "text-[#32A85A]"
                          }`}
                        />
                      </div>
                    )}
                    <span className="truncate">{act.name}</span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 ml-auto shrink-0 ${
                        selectedId === act.id ? "text-white/80" : "text-gray-300"
                      }`}
                    />
                  </button>
                ))
              : destinations.map((dest) => (
                  <button
                    key={dest.id}
                    onMouseEnter={() => setSelectedId(dest.id)}
                    onClick={() => setSelectedId(dest.id)}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14.5px] font-medium transition-colors ${
                      selectedId === dest.id
                        ? "bg-[#32A85A] text-white shadow-sm"
                        : "text-gray-700 hover:bg-emerald-50 hover:text-[#32A85A]"
                    }`}
                  >
                    {dest.image ? (
                      <img
                        src={getImageUrl(dest.image)}
                        alt={dest.name}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                        <MapPin
                          className={`w-4 h-4 ${
                            selectedId === dest.id ? "text-white" : "text-[#32A85A]"
                          }`}
                        />
                      </div>
                    )}
                    <span className="truncate">{dest.name}</span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 ml-auto shrink-0 ${
                        selectedId === dest.id ? "text-white/80" : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
          </div>
        </div>

        {/* Right Column — Trips */}
        <div className="flex-1 p-4 min-h-[480px] flex flex-col justify-between min-w-0">
          {loadingTrips ? (
            <div className="flex items-center justify-center h-full gap-2 text-gray-400 py-16">
              <Loader2 className="w-5 h-5 animate-spin text-[#32A85A]" />
              <span className="text-sm">Loading trips...</span>
            </div>
          ) : trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-1.5 py-16">
              <Mountain className="w-9 h-9 opacity-40" />
              <p className="text-sm">No trips found for this selection.</p>
            </div>
          ) : (
            <div>
              <div
                className={
                  trips.length <= 2
                    ? "grid grid-cols-1 sm:grid-cols-2 gap-4 xl:gap-6 max-w-2xl"
                    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 xl:gap-4"
                }
              >
                {trips.slice(0, 9).map((trip) => (
                  <Link
                    key={trip.id}
                    href={`/trips/${trip.slug}`}
                    onClick={onClose}
                    className="group/trip flex items-start gap-2.5 xl:gap-3 bg-white hover:bg-gray-50/80 transition-colors rounded-[4px] p-2"
                  >
                    {/* Left: Image */}
                    <div className="relative w-16 h-16 xl:w-18 xl:h-18 rounded-[4px] overflow-hidden bg-gray-100 shrink-0">
                      {trip.featured_image ? (
                        <img
                          src={getImageUrl(trip.featured_image)}
                          alt={trip.title}
                          className="w-full h-full object-cover group-hover/trip:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Mountain className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Right Column: Title, Destination/Activity, Price */}
                    <div className="flex-1 min-w-0 flex flex-col justify-start gap-1">
                      <h4 className="text-[13.5px] xl:text-[14.5px] font-semibold text-gray-900 leading-snug group-hover/trip:text-[#32A85A] transition-colors break-words">
                        {trip.title}
                      </h4>
                      {trip.destination?.name && (
                        <p className="text-[11.5px] text-gray-500 font-medium flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-gray-400 shrink-0" />
                          <span className="truncate">{trip.destination.name}</span>
                        </p>
                      )}
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-[12.5px] xl:text-[13.5px] font-bold text-[#32A85A]">
                          ${trip.default_price.toLocaleString()}
                        </span>
                        {trip.discount > 0 && (
                          <span className="text-[10.5px] text-gray-400 line-through font-normal">
                            ${(trip.default_price + trip.discount).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* View All Link */}
          {selectedId && (
            <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between px-1">
              <p className="text-xs text-gray-400 hidden sm:block">
                Showing popular packages
              </p>
              <Link
                href={getViewAllLink()}
                onClick={onClose}
                className="text-[13px] font-semibold text-[#32A85A] hover:text-[#288849] flex items-center gap-1 transition-colors ml-auto sm:ml-0"
              >
                <span>{getViewAllLabel()}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Mobile Mega Menu Accordion with Trips ── */
function MobileMegaMenu({
  item,
  allActivities,
  allDestinations,
  onClose,
}: {
  item: MenuItemData;
  allActivities: ActivityPreferenceItem[];
  allDestinations: DestinationItem[];
  onClose: () => void;
}) {
  const isActivityList = item.mega_config?.mega_type === "activities";
  const isSpecificTrips =
    item.mega_config?.mega_type === "trips" ||
    ((item.mega_config?.trip_ids?.length || 0) > 0 &&
      !(item.mega_config?.activity_preference_ids?.length) &&
      !(item.mega_config?.destination_ids?.length));
  const tripIds = item.mega_config?.trip_ids || [];

  const activityIds = item.mega_config?.activity_preference_ids || [];
  const destinationIds = item.mega_config?.destination_ids || [];
  const activities = allActivities.filter((a) => activityIds.includes(a.id));
  const destinations = allDestinations.filter((d) => destinationIds.includes(d.id));

  const hasActivities = activities.length > 0;
  const hasDestinations = destinations.length > 0;

  const [activeTab, setActiveTab] = useState<"activities" | "destinations">(
    hasActivities ? "activities" : "destinations"
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);

  // Fetch for Type 2: Specific Trips
  useEffect(() => {
    if (!isSpecificTrips) return;
    if (tripIds.length === 0) {
      setTrips([]);
      return;
    }
    setLoadingTrips(true);
    api
      .get<TripItem[]>("/trips/search", { ids: tripIds.join(","), per_page: 9 })
      .then((res) => {
        const data = res.data;
        const list = Array.isArray(data) ? data : [];
        setTrips(list);
      })
      .catch(() => setTrips([]))
      .finally(() => setLoadingTrips(false));
  }, [isSpecificTrips, tripIds.join(",")]);

  // Auto-select first item when tab changes (for Categories mode)
  useEffect(() => {
    if (isSpecificTrips || isActivityList) return;
    const list = activeTab === "activities" ? activities : destinations;
    if (list.length > 0) {
      setSelectedId(list[0].id);
    } else {
      setSelectedId(null);
    }
  }, [isSpecificTrips, activeTab, activities.length, destinations.length]);

  // Fetch trips for Categories mode
  useEffect(() => {
    if (isSpecificTrips || isActivityList) return;
    if (!selectedId) {
      setTrips([]);
      return;
    }
    setLoadingTrips(true);
    const params: Record<string, string | number | undefined> = { per_page: 4 };
    if (activeTab === "activities") {
      params.activity_preference_id = selectedId;
    } else {
      params.destination_id = selectedId;
    }

    api
      .get<TripItem[]>("/trips/search", params)
      .then((res) => {
        const data = res.data;
        const list = Array.isArray(data) ? data : [];
        setTrips(list);
      })
      .catch(() => setTrips([]))
      .finally(() => setLoadingTrips(false));
  }, [isSpecificTrips, selectedId, activeTab]);

  const getViewAllLink = () => {
    if (activeTab === "activities" && selectedId) {
      const act = activities.find((a) => a.id === selectedId);
      return act ? `/activities/${act.slug}` : "/trips";
    }
    if (activeTab === "destinations" && selectedId) {
      const dest = destinations.find((d) => d.id === selectedId);
      return dest ? `/destinations/${dest.slug}` : "#";
    }
    return "#";
  };

  const getViewAllLabel = () => {
    if (activeTab === "activities") {
      const act = activities.find((a) => a.id === selectedId);
      return `View all ${act?.name || ""} trips`;
    }
    const dest = destinations.find((d) => d.id === selectedId);
    return `View all ${dest?.name || ""} trips`;
  };

  if (isActivityList && activityIds.length === 0) return null;
  if (!isActivityList && !isSpecificTrips && !hasActivities && !hasDestinations) return null;
  if (isSpecificTrips && tripIds.length === 0) return null;

  /* ── Render Type 3 on mobile: Activity Preferences (direct links) ── */
  if (isActivityList) {
    return (
      <div className="bg-gray-50/70 rounded-lg p-2.5 mt-1.5 space-y-2 border border-gray-100">
        <div className="flex items-center justify-between px-1">
          <p className="text-[13px] font-semibold text-gray-700">Activities</p>
          <Link
            href={item.url && item.url !== "#" ? normalizeMenuUrl(item.url) : "/activities"}
            onClick={onClose}
            className="text-xs text-[#32A85A] font-semibold"
          >
            View all
          </Link>
        </div>
        {activities.length === 0 ? (
          <div className="text-center py-4 text-xs text-gray-400">No activities selected yet.</div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {activities.map((act) => (
              <Link
                key={act.id}
                href={`/activities/${act.slug}`}
                onClick={onClose}
                className="flex items-center gap-2 bg-white p-2 rounded-md shadow-xs border border-gray-100 hover:border-emerald-200 transition-colors"
              >
                {act.image ? (
                  <img
                    src={getImageUrl(act.image)}
                    alt={act.name}
                    className="w-8 h-8 rounded-md object-cover shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-md bg-emerald-100 flex items-center justify-center shrink-0">
                    <Compass className="w-3.5 h-3.5 text-[#32A85A]" />
                  </div>
                )}
                <span className="text-[13px] font-semibold text-gray-800 truncate">{act.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ── Render Type 2 on mobile: Specific Trips (Only Added Trips) ── */
  if (isSpecificTrips) {
    return (
      <div className="bg-gray-50/70 rounded-lg p-2.5 mt-1.5 space-y-2 border border-gray-100">
        <div className="flex items-center justify-between px-1">
          <p className="text-[13px] font-semibold text-gray-700">Featured Trips</p>
          <Link
            href={item.url && item.url !== "#" ? normalizeMenuUrl(item.url) : "/trips"}
            onClick={onClose}
            className="text-xs text-[#32A85A] font-semibold"
          >
            View all
          </Link>
        </div>
        {loadingTrips ? (
          <div className="flex items-center justify-center gap-2 text-gray-400 py-6">
            <Loader2 className="w-4 h-4 animate-spin text-[#32A85A]" />
            <span className="text-xs">Loading trips...</span>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-4 text-xs text-gray-400">No trips added yet.</div>
        ) : (
          <div className="space-y-2">
            {trips.slice(0, 9).map((trip) => (
              <Link
                key={trip.id}
                href={`/trips/${trip.slug}`}
                onClick={onClose}
                className="flex items-start gap-2.5 bg-white p-2 rounded-md shadow-xs border border-gray-100 hover:border-emerald-200 transition-colors"
              >
                <div className="relative w-14 h-14 rounded overflow-hidden bg-gray-100 shrink-0">
                  {trip.featured_image ? (
                    <img
                      src={getImageUrl(trip.featured_image)}
                      alt={trip.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Mountain className="w-4 h-4 text-gray-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[13px] font-semibold text-gray-900 truncate">
                    {trip.title}
                  </h4>
                  {trip.destination?.name && (
                    <p className="text-[11.5px] text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-2.5 h-2.5 text-gray-400" />
                      <span className="truncate">{trip.destination.name}</span>
                    </p>
                  )}
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-[13px] font-bold text-[#32A85A]">
                      ${trip.default_price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gray-50/70 rounded-lg p-2.5 mt-1.5 space-y-2.5 border border-gray-100">
      {/* Mobile Tabs */}
      {hasActivities && hasDestinations && (
        <div className="flex bg-gray-200/70 p-0.5 rounded-md">
          <button
            type="button"
            onClick={() => setActiveTab("activities")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[13px] font-semibold rounded transition-colors ${
              activeTab === "activities"
                ? "bg-white text-[#32A85A] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Activities
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("destinations")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[13px] font-semibold rounded transition-colors ${
              activeTab === "destinations"
                ? "bg-white text-[#32A85A] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Destinations
          </button>
        </div>
      )}

      {/* Horizontal pill list of categories */}
      <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none no-scrollbar">
        {(activeTab === "activities" ? activities : destinations).map((cat) => {
          const isSelected = selectedId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedId(cat.id)}
              className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                isSelected
                  ? "bg-[#32A85A] text-white shadow-xs"
                  : "bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200"
              }`}
            >
              {cat.image ? (
                <img
                  src={getImageUrl(cat.image)}
                  alt={cat.name}
                  className="w-4 h-4 rounded-full object-cover shrink-0"
                />
              ) : null}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Trips list */}
      <div className="space-y-2 pt-1">
        {loadingTrips ? (
          <div className="flex items-center justify-center gap-2 text-gray-400 py-6">
            <Loader2 className="w-4 h-4 animate-spin text-[#32A85A]" />
            <span className="text-sm">Loading trips...</span>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-4 text-sm text-gray-400">
            No trips found.
          </div>
        ) : (
          <div className="space-y-2">
            {trips.map((trip) => (
              <Link
                key={trip.id}
                href={`/trips/${trip.slug}`}
                onClick={onClose}
                className="flex items-start gap-2.5 bg-white p-2 rounded-md shadow-xs border border-gray-100 hover:border-emerald-200 transition-colors"
              >
                <div className="relative w-14 h-14 rounded overflow-hidden bg-gray-100 shrink-0">
                  {trip.featured_image ? (
                    <img
                      src={getImageUrl(trip.featured_image)}
                      alt={trip.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Mountain className="w-4 h-4 text-gray-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[13px] font-semibold text-gray-900 leading-snug break-words">
                    {trip.title}
                  </h4>
                  {trip.destination?.name && (
                    <p className="text-[11.5px] text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-2.5 h-2.5 text-gray-400 shrink-0" />
                      <span className="truncate">{trip.destination.name}</span>
                    </p>
                  )}
                  <p className="text-[13px] font-bold text-[#32A85A] mt-1">
                    ${trip.default_price.toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}

            {/* View all link */}
            <div className="pt-1 text-right">
              <Link
                href={getViewAllLink()}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#32A85A] hover:underline"
              >
                <span>{getViewAllLabel()}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Search Overlay Component ── */
function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<TripItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Focus input when overlay opens
  useEffect(() => {
    if (open) {
      setSearchQuery("");
      setSuggestions([]);
      setShowSuggestions(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // Lock body scroll when overlay is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Debounced search
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || q.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timer = setTimeout(() => {
      api
        .get<TripItem[] | { data?: TripItem[] }>("/trips/search", { search: q, per_page: 6 })
        .then((res) => {
          let list: TripItem[] = [];
          if (Array.isArray(res.data)) {
            list = res.data;
          } else if (res.data && "data" in res.data && Array.isArray(res.data.data)) {
            list = res.data.data;
          }
          setSuggestions(list);
        })
        .catch(() => setSuggestions([]))
        .finally(() => setIsLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      router.push(`/trips?search=${encodeURIComponent(searchQuery.trim())}`);
      onClose();
    } else {
      router.push("/trips");
      onClose();
    }
  };

  const handleSelectTrip = (slug: string) => {
    setShowSuggestions(false);
    router.push(`/trips/${slug}`);
    onClose();
  };

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in-50 duration-200" />

      {/* Search Panel */}
      <div
        ref={containerRef}
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in-50 zoom-in-98 duration-200"
      >
        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex items-center gap-3 p-4 border-b border-gray-100">
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search trips, treks, destinations..."
            className="flex-1 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSuggestions([]);
                inputRef.current?.focus();
              }}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            ESC
          </button>
        </form>

        {/* Suggestions Dropdown */}
        {showSuggestions && searchQuery.trim().length >= 2 && (
          <div className="max-h-[50vh] overflow-y-auto">
            {isLoading && suggestions.length === 0 ? (
              <div className="flex items-center justify-center py-8 gap-2 text-gray-500 text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-[#32A85A]" />
                <span>Searching trips...</span>
              </div>
            ) : suggestions.length > 0 ? (
              <div className="py-2">
                <div className="px-4 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Suggested Treks &amp; Expeditions
                </div>
                {suggestions.map((trip) => {
                  const price = trip.discount > 0
                    ? trip.default_price - trip.discount
                    : trip.default_price;
                  return (
                    <div
                      key={trip.id}
                      onClick={() => handleSelectTrip(trip.slug)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-emerald-50/70 cursor-pointer transition-colors group/item"
                    >
                      <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                        {trip.featured_image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={getImageUrl(trip.featured_image)}
                            alt={trip.title}
                            className="w-full h-full object-cover group-hover/item:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                            <Mountain className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-poppins font-semibold text-xs sm:text-[13px] text-[#073B63] group-hover/item:text-[#32A85A] transition-colors truncate">
                          {trip.title}
                        </h4>
                        <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-0.5">
                          {trip.destination?.name && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#136CA7]" />
                              <span className="truncate">{trip.destination.name}</span>
                            </span>
                          )}
                          {trip.facts?.duration && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#32A85A]" />
                              <span>{trip.facts.duration}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      {price > 0 && (
                        <div className="text-right shrink-0">
                          <span className="font-poppins font-bold text-xs text-[#073B63]">
                            ${price.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className="p-2 border-t border-gray-100 bg-gray-50/70">
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#32A85A] hover:text-[#288849] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>See all results for &ldquo;{searchQuery}&rdquo;</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-gray-500">
                No matching trips found for &ldquo;{searchQuery}&rdquo;.
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#136CA7] hover:underline"
                  >
                    <span>Search all catalog</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Links when no search */}
        {(!searchQuery.trim() || searchQuery.trim().length < 2) && (
          <div className="p-4">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/trips"
                onClick={onClose}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-emerald-50 hover:text-[#32A85A] rounded-full transition-colors"
              >
                All Trips
              </Link>
              <Link
                href="/destinations"
                onClick={onClose}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-emerald-50 hover:text-[#32A85A] rounded-full transition-colors"
              >
                Destinations
              </Link>
              <Link
                href="/about"
                onClick={onClose}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-emerald-50 hover:text-[#32A85A] rounded-full transition-colors"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                onClick={onClose}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-emerald-50 hover:text-[#32A85A] rounded-full transition-colors"
              >
                Contact
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ── Main Nav ── */
export function MainNav({ menuItems, settings }: MainNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedMobileMenu, setExpandedMobileMenu] = useState<number | null>(null);
  const { ids, hydrated } = useWishlistContext();
  const wishlistCount = hydrated ? ids.length : 0;
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const logoUrl = getImageUrl(settings.site_logo) || "/logo.png";
  const navItems = menuItems && menuItems.length > 0 ? menuItems : DEFAULT_MENU_ITEMS;

  // Activity preferences & destinations for mega menus
  const [allActivities, setAllActivities] = useState<ActivityPreferenceItem[]>([]);
  const [allDestinations, setAllDestinations] = useState<DestinationItem[]>([]);

  const megaMenuIds = navItems
    .filter((item) => item.type === "mega" && item.mega_config?.activity_preference_ids?.length)
    .flatMap((item) => item.mega_config!.activity_preference_ids!);

  const megaDestIds = navItems
    .filter((item) => item.type === "mega" && item.mega_config?.destination_ids?.length)
    .flatMap((item) => item.mega_config!.destination_ids!);

  const hasMegaMenus = megaMenuIds.length > 0 || megaDestIds.length > 0;

  useEffect(() => {
    if (hasMegaMenus) {
      if (megaMenuIds.length > 0) {
        api
          .get<ActivityPreferenceItem[]>("/activity-preferences/active", { per_page: 100 })
          .then((res) => {
            const list = Array.isArray(res.data) ? res.data : ((res.data as unknown as { data?: ActivityPreferenceItem[] })?.data || []);
            setAllActivities(list);
          })
          .catch(() => {});
      }
      if (megaDestIds.length > 0) {
        api
          .get<DestinationItem[]>("/destinations/active", { per_page: 100 })
          .then((res) => {
            const list = Array.isArray(res.data) ? res.data : ((res.data as unknown as { data?: DestinationItem[] })?.data || []);
            setAllDestinations(list);
          })
          .catch(() => {});
      }
    }
  }, [hasMegaMenus, megaMenuIds.join(","), megaDestIds.join(",")]);

  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (id: number) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActiveDropdownId(id);
  };

  const handleMouseLeave = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdownId(null);
    }, 250);
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const toggleMobileSubmenu = (id: number) => {
    setExpandedMobileMenu((prev) => (prev === id ? null : id));
  };

  return (
    <nav className="w-full bg-gradient-to-r from-[#F4F8FB]/95 via-[#F2FDF9]/95 to-[#EFFFFA]/95 backdrop-blur-md border-b border-[#E1F3EB]">
      {/* Relative container across logo, nav items, and right search/wishlist */}
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[64px] sm:h-[72px] lg:h-[80px] flex items-center justify-between gap-2">
        {/* Logo & Desktop Nav Wrapper */}
        <div className="flex items-center justify-between flex-1 min-w-0 mr-4 sm:mr-6">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center group py-1 shrink-0" aria-label={siteName}>
            {logoUrl ? (
              <div className="relative h-11 w-40 xs:h-12 xs:w-48 sm:h-14 sm:w-56 lg:h-16 lg:w-64 max-h-[58px] sm:max-h-[70px]">
                <Image
                  src={logoUrl}
                  alt={siteName}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 640px) 190px, 256px"
                  className="object-contain object-left group-hover:scale-105 transition-transform"
                />
              </div>
            ) : (
              <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#024C79] to-[#136CA7] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <Mountain className="w-6 h-6 sm:w-8 sm:h-8 text-[#9DE2B0]" />
              </div>
            )}
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-7">
            {navItems.map((item) => {
              const hasChildren = item.children && item.children.length > 0;
              const isMega = item.type === "mega";
              const isOpen = activeDropdownId === item.id;

              return (
                <div
                  key={item.id}
                  className={isMega ? "" : "relative"}
                  onMouseEnter={() => (hasChildren || isMega) && handleMouseEnter(item.id)}
                  onMouseLeave={handleMouseLeave}
                >
                  <Link
                    href={normalizeMenuUrl(item.url)}
                    className={`flex items-center gap-1 text-[13px] font-poppins font-bold uppercase tracking-wider py-6 transition-colors ${
                      isOpen ? "text-[#32A85A]" : "text-[#132B37] hover:text-[#32A85A]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {(hasChildren || isMega) && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#32A85A]" : "text-gray-500"
                        }`}
                      />
                    )}
                  </Link>

                  {/* Regular dropdown */}
                  {hasChildren && !isMega && isOpen && (
                    <div
                      className="absolute left-0 top-full pt-2 z-50 animate-in fade-in-50 zoom-in-95 duration-150"
                      onMouseEnter={() => handleMouseEnter(item.id)}
                      onMouseLeave={handleMouseLeave}
                    >
                      {/* Invisible hover bridge to prevent closing on gap */}
                      <div className="absolute -top-3 left-0 right-0 h-4 bg-transparent" />
                      <div className="w-56 bg-white border border-gray-100 shadow-xl rounded-lg py-2 overflow-hidden">
                        {item.children!.map((child) => (
                          <Link
                            key={child.id}
                            href={normalizeMenuUrl(child.url)}
                            onClick={() => setActiveDropdownId(null)}
                            className="block px-4 py-2.5 text-[13.5px] font-semibold text-gray-700 hover:bg-emerald-50 hover:text-[#32A85A] transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Mega menu dropdown */}
                  {isMega && (
                    <MegaMenuDropdown
                      item={item}
                      allActivities={allActivities}
                      allDestinations={allDestinations}
                      isOpen={isOpen}
                      onMouseEnter={() => handleMouseEnter(item.id)}
                      onMouseLeave={handleMouseLeave}
                      onClose={() => setActiveDropdownId(null)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Search & Wishlist */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search trips"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/80 hover:bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-[#136CA7] shadow-xs transition-all"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Wishlist Link with Dynamic Count Badge */}
          <Link
            href="/wishlist"
            aria-label="Saved favorites"
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/80 hover:bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-red-500 shadow-xs transition-all"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                wishlistCount > 0 ? "text-red-500 fill-red-500" : ""
              }`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center shadow-xs animate-in zoom-in-75 leading-none">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 sm:p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-black/5 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <MenuIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 pt-3 pb-6 space-y-2 max-h-[calc(100vh-100px)] overflow-y-auto shadow-xl">
          {navItems.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const isMega = item.type === "mega";
            const isExpanded = expandedMobileMenu === item.id;

            const megaActivities = isMega
              ? allActivities.filter((a) =>
                  item.mega_config?.activity_preference_ids?.includes(a.id)
                )
              : [];
            const megaDestinations = isMega
              ? allDestinations.filter((d) =>
                  item.mega_config?.destination_ids?.includes(d.id)
                )
              : [];

            return (
              <div key={item.id} className="border-b border-gray-100 last:border-0 pb-1">
                <div className="flex items-center justify-between">
                  <Link
                    href={isMega ? "#" : normalizeMenuUrl(item.url)}
                    onClick={() => !isMega && setMobileOpen(false)}
                    className="block py-2 text-sm font-semibold text-gray-800 hover:text-[#32A85A] uppercase tracking-wide flex-1"
                  >
                    {item.label}
                  </Link>
                  {(hasChildren || isMega) && (
                    <button
                      onClick={() => toggleMobileSubmenu(item.id)}
                      className="p-2 text-gray-500 hover:text-[#32A85A]"
                      aria-label={`Toggle ${item.label} submenu`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-[#32A85A]" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* Regular submenu */}
                {hasChildren && !isMega && isExpanded && (
                  <div className="pl-4 pb-2 space-y-1 bg-gray-50/60 rounded-md mt-1 py-2">
                    {item.children!.map((child) => (
                      <Link
                        key={child.id}
                        href={normalizeMenuUrl(child.url)}
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-1.5 text-[13.5px] font-medium text-gray-600 hover:text-[#32A85A] hover:bg-emerald-50 rounded"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Mobile mega menu */}
                {isMega && isExpanded && (
                  <MobileMegaMenu
                    item={item}
                    allActivities={allActivities}
                    allDestinations={allDestinations}
                    onClose={() => setMobileOpen(false)}
                  />
                )}
              </div>
            );
          })}

          <Link
            href="/wishlist"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between py-2 text-sm font-semibold text-gray-800 hover:text-[#32A85A] uppercase"
          >
            <div className="flex items-center gap-2">
              <Heart
                className={`w-4 h-4 ${
                  wishlistCount > 0 ? "text-red-500 fill-red-500" : ""
                }`}
              />
              <span>Wishlist</span>
            </div>
            {wishlistCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-500 text-white font-bold text-xs">
                {wishlistCount}
              </span>
            )}
          </Link>

          <div className="pt-3">
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center py-2.5 rounded-full bg-[#32A85A] hover:bg-[#2c9650] text-white font-bold text-sm shadow-md transition-colors"
            >
              Plan Your Adventure
            </Link>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </nav>
  );
}
