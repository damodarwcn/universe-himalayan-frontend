"use client";

import { useState, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  List as ListIcon,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  CheckCircle2,
  Users,
  ShieldCheck,
  Clock,
  ArrowRight
} from "lucide-react";
import { TripDetail, TripDepartureItem, SiteSettings } from "@/lib/server-api";
import { useWishlistContext } from "@/lib/wishlist-context";
import { toast } from "sonner";

interface TripFixedDeparturesProps {
  trip: TripDetail;
  departures?: TripDepartureItem[];
  settings?: SiteSettings;
  onSelectDeparture?: (departure: TripDepartureItem) => void;
}

export function TripFixedDepartures({
  trip,
  departures,
  settings,
  onSelectDeparture,
}: TripFixedDeparturesProps) {
  const { toggle, has, hydrated } = useWishlistContext();
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  // If no departures configured, hide section
  if (!departures || departures.length === 0) {
    return null;
  }

  // Parse default trip price and duration
  const defaultPrice = trip.default_price || 1200;
  const discountPercent = trip.discount || 0;
  const tripDurationDays = (() => {
    if (trip.facts?.duration) {
      const match = trip.facts.duration.match(/\d+/);
      if (match) return parseInt(match[0], 10);
    }
    return 14;
  })();

  // Format departure items with computed metadata
  const formattedDepartures = useMemo(() => {
    return departures.map((dep, idx) => {
      const startDate = new Date(dep.start_date);
      const endDate = dep.end_date
        ? new Date(dep.end_date)
        : new Date(startDate.getTime() + tripDurationDays * 24 * 60 * 60 * 1000);

      const seatsLeft = dep.seats_available !== undefined ? dep.seats_available : 8;
      const basePrice = dep.price_override ? Number(dep.price_override) : defaultPrice;
      const saveAmount = discountPercent > 0 ? (basePrice * discountPercent) / 100 : 0;
      const finalPrice = basePrice - saveAmount;

      const durationDays = Math.max(
        1,
        Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
      );

      // Social mock travelers for visual depth
      const mockTravelers = [
        { count: 2, flag: "uk", country: "United Kingdom", name: "Ruby M.", bookedDate: "11 Jul 2026" },
        { count: 1, flag: "🇦🇺", country: "Australia", name: "Sarah K.", bookedDate: "17 Dec 2025" },
        { count: 3, flag: "🇩🇪", country: "Germany", name: "Lukas W.", bookedDate: "22 Jan 2026" },
        { count: 2, flag: "🇺🇸", country: "United States", name: "David P.", bookedDate: "05 Feb 2026" },
        { count: 1, flag: "🇨🇦", country: "Canada", name: "Emma B.", bookedDate: "19 Mar 2026" },
      ];
      const travelerInfo = mockTravelers[idx % mockTravelers.length];

      return {
        ...dep,
        startDateObj: startDate,
        endDateObj: endDate,
        seatsLeft,
        basePrice,
        finalPrice,
        saveAmount,
        durationDays,
        travelerInfo,
        monthYearKey: `${startDate.getFullYear()}-${startDate.getMonth()}`,
        monthName: startDate.toLocaleString("default", { month: "short" }).toUpperCase(),
        monthFullName: startDate.toLocaleString("default", { month: "long" }),
        year: startDate.getFullYear(),
        dayNum: startDate.getDate(),
        startFormatted: startDate.toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short",
        }),
        endFormatted: endDate.toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };
    });
  }, [departures, defaultPrice, discountPercent, tripDurationDays]);

  // Calendar month selection
  const availableMonthKeys = useMemo(() => {
    const keys: Array<{ key: string; label: string; year: number; month: number }> = [];
    const seen = new Set<string>();

    formattedDepartures.forEach((dep) => {
      if (!seen.has(dep.monthYearKey)) {
        seen.add(dep.monthYearKey);
        keys.push({
          key: dep.monthYearKey,
          label: `${dep.monthFullName} ${dep.year}`,
          year: dep.year,
          month: dep.startDateObj.getMonth(),
        });
      }
    });

    return keys.length > 0
      ? keys
      : [
          {
            key: `${new Date().getFullYear()}-${new Date().getMonth()}`,
            label: `${new Date().toLocaleString("default", { month: "long" })} ${new Date().getFullYear()}`,
            year: new Date().getFullYear(),
            month: new Date().getMonth(),
          },
        ];
  }, [formattedDepartures]);

  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);
  const currentMonthData = availableMonthKeys[selectedMonthIdx] || availableMonthKeys[0];

  // Active selected departure for detail preview
  const [selectedDepartureId, setSelectedDepartureId] = useState<number | null>(
    formattedDepartures[0]?.id || null
  );

  const selectedDeparture = useMemo(() => {
    return (
      formattedDepartures.find((d) => d.id === selectedDepartureId) ||
      formattedDepartures[0]
    );
  }, [formattedDepartures, selectedDepartureId]);

  // Calendar matrix calculation
  const calendarDays = useMemo(() => {
    const year = currentMonthData.year;
    const month = currentMonthData.month;
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days = [];
    // Leading empty slots
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: null, dateStr: null, departure: null });
    }
    // Days of month
    for (let day = 1; day <= totalDays; day++) {
      const matchDep = formattedDepartures.find(
        (d) =>
          d.startDateObj.getFullYear() === year &&
          d.startDateObj.getMonth() === month &&
          d.startDateObj.getDate() === day
      );
      days.push({
        day,
        dateStr: `${year}-${month + 1}-${day}`,
        departure: matchDep || null,
      });
    }
    return days;
  }, [currentMonthData, formattedDepartures]);

  const whatsappPhone =
    settings?.whatsapp?.replace(/[^0-9]/g, "") ||
    settings?.site_phone?.replace(/[^0-9]/g, "") ||
    "9779844555766";

  const handleBookNow = (dep: typeof formattedDepartures[0]) => {
    if (onSelectDeparture) {
      onSelectDeparture(dep);
    }
    // Smooth scroll to sticky booking sidebar or trigger toast
    const bookingElement = document.getElementById("booking-card-container");
    if (bookingElement) {
      bookingElement.scrollIntoView({ behavior: "smooth" });
    }
    toast.success(`Selected departure: ${dep.startFormatted} - ${dep.endFormatted}`);
  };

  return (
    <div id="departures" className="space-y-6 font-poppins text-gray-800 scroll-mt-20">
      {/* Header with Title and List/Calendar Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-xl sm:text-2xl text-[#172B3A] tracking-tight">
              Fixed Departures &amp; Availability
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Join a guaranteed small group departure or pick your preferred dates.
          </p>
        </div>

        {/* View Toggle Switcher */}
        <div className="flex items-center bg-gray-100 p-0.5 rounded-xl border border-gray-200/80 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === "list"
                ? "bg-white text-[#00456C] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <ListIcon className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === "calendar"
                ? "bg-white text-[#00456C] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
        </div>
      </div>

      {/* ======================= LIST VIEW ======================= */}
      {viewMode === "list" && (
        <div className="space-y-3.5">
          {formattedDepartures.map((dep) => {
            const isFav = hydrated && has(trip.id);
            const isAvailable = dep.seatsLeft > 5;
            const isFilling = dep.seatsLeft > 0 && dep.seatsLeft <= 5;
            const isSoldOut = dep.seatsLeft <= 0;

            return (
              <div
                key={dep.id}
                className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all border-l-4 border-l-[#32A85A]"
              >
                {/* Main Card Content */}
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left: Date Badge + Details */}
                  <div className="flex items-start sm:items-center gap-4 sm:gap-5 flex-1 min-w-0">
                    {/* Date Block */}
                    <div className="flex flex-col items-center shrink-0">
                      <div className="w-14 sm:w-16 rounded-xl overflow-hidden border border-blue-200 shadow-xs bg-white text-center">
                        <div className="bg-[#0084C7] text-white text-[11.5px] font-bold uppercase py-0.5 tracking-wider">
                          {dep.monthName}
                        </div>
                        <div className="py-0.5">
                          <span className="font-clash font-semibold text-xl sm:text-2xl text-[#172B3A] block leading-tight">
                            {dep.dayNum}
                          </span>
                          <span className="text-[10.5px] text-gray-500 font-medium block">
                            {dep.year}
                          </span>
                        </div>
                      </div>
                      <span className="mt-1.5 text-[11.5px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                        {dep.durationDays} days
                      </span>
                    </div>

                    {/* Middle Details */}
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="font-clash font-semibold text-sm sm:text-base text-[#172B3A] leading-snug flex items-center gap-2 flex-wrap">
                        <span>{dep.startFormatted}</span>
                        <span className="text-[#0084C7] text-xs">→</span>
                        <span>{dep.endFormatted}</span>
                      </h4>

                      <div className="flex items-center gap-2.5 flex-wrap text-xs">
                        {isAvailable && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16582E] font-medium border border-emerald-200 text-[12.5px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#32A85A]" />
                            Available · {dep.seatsLeft} spaces left
                          </span>
                        )}
                        {isFilling && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-medium border border-amber-200 text-[12.5px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Filling fast · Only {dep.seatsLeft} left
                          </span>
                        )}
                        {isSoldOut && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium text-[12.5px]">
                            Sold Out
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 text-gray-500 text-[12.5px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#32A85A]" />
                          Guaranteed to run
                        </span>
                      </div>

                      {/* Travelers Going */}
                      <div className="flex items-center gap-1.5 text-[13px] text-gray-600 font-normal pt-0.5">
                        <span className="text-sm">{dep.travelerInfo.flag}</span>
                        <span>{dep.travelerInfo.count} going</span>
                        <span className="text-[#0084C7] hover:underline cursor-pointer ml-1">
                          see who&apos;s going &rsaquo;
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Pricing & Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between lg:justify-center gap-3.5 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <div className="text-left lg:text-right">
                      <div className="font-clash font-bold text-xl sm:text-2xl text-[#172B3A]">
                        USD {dep.finalPrice.toLocaleString()}
                      </div>
                      {dep.saveAmount > 0 && (
                        <div className="text-[12.5px] text-gray-400 font-normal">
                          <span className="line-through mr-1.5">
                            USD {dep.basePrice.toLocaleString()}
                          </span>
                          <span className="text-[#E84A3B] font-semibold">
                            Save USD {dep.saveAmount.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons Row */}
                    <div className="flex items-center gap-2">
                      {/* Wishlist */}
                      <button
                        type="button"
                        onClick={() => toggle(trip.id)}
                        aria-label="Add to wishlist"
                        className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                          isFav
                            ? "bg-red-50 text-red-500 border-red-200"
                            : "bg-white text-gray-500 hover:text-red-500 border-gray-200 shadow-xs"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? "fill-red-500" : ""}`} />
                      </button>

                      {/* WhatsApp Inquiry */}
                      <a
                        href={`https://wa.me/${whatsappPhone}?text=Hi%2C%20I%20am%20interested%20in%20${encodeURIComponent(
                          trip.title
                        )}%20departure%20on%20${encodeURIComponent(dep.startFormatted)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Chat on WhatsApp"
                        className="w-9 h-9 rounded-full border border-emerald-300 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center transition-all shadow-xs"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>

                      {/* Book Now Button */}
                      <button
                        type="button"
                        onClick={() => handleBookNow(dep)}
                        className="px-5 h-9 rounded-full bg-[#0084C7] hover:bg-[#0275b0] text-white font-clash font-semibold text-[13px] tracking-wide shadow-xs hover:shadow-sm transition-all"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Social Proof Bar */}
                <div className="bg-[#FFFDF7] px-4 sm:px-5 py-2 border-t border-amber-100/80 flex items-center justify-between text-[12.5px] text-gray-600 gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="relative w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-semibold text-[9px] flex items-center justify-center shrink-0">
                      RM
                      <span className="absolute -bottom-0.5 -right-0.5 text-[9px]">
                        {dep.travelerInfo.flag}
                      </span>
                    </div>
                    <span>
                      <strong className="text-gray-800 font-semibold">{dep.travelerInfo.name}</strong> from{" "}
                      <span className="text-gray-700 font-medium">{dep.travelerInfo.country}</span> ·{" "}
                      <span className="text-gray-400">Latest booking on this departure</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-700 font-normal text-[11.5px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Booked {dep.travelerInfo.bookedDate}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================= CALENDAR VIEW ======================= */}
      {viewMode === "calendar" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-3.5 sm:p-5 shadow-xs space-y-4">
            {/* Month-Year Selector Navigation */}
            <div className="flex items-center justify-between max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => setSelectedMonthIdx((prev) => Math.max(0, prev - 1))}
                disabled={selectedMonthIdx === 0}
                aria-label="Previous month"
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                  selectedMonthIdx === 0
                    ? "border-gray-200 text-gray-300 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-gray-100 shadow-xs"
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {/* Month Dropdown / Selector */}
              <div className="relative">
                <select
                  value={selectedMonthIdx}
                  onChange={(e) => setSelectedMonthIdx(Number(e.target.value))}
                  className="appearance-none font-clash font-semibold text-xs sm:text-sm text-[#172B3A] bg-gray-50 hover:bg-gray-100 border border-gray-200 px-4 py-1.5 rounded-lg pr-7 cursor-pointer focus:outline-hidden"
                >
                  {availableMonthKeys.map((item, idx) => (
                    <option key={item.key} value={idx}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 text-xs">
                  ▾
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedMonthIdx((prev) =>
                    Math.min(availableMonthKeys.length - 1, prev + 1)
                  )
                }
                disabled={selectedMonthIdx >= availableMonthKeys.length - 1}
                aria-label="Next month"
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                  selectedMonthIdx >= availableMonthKeys.length - 1
                    ? "border-gray-200 text-gray-300 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-gray-100 shadow-xs"
                }`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-1 text-center font-clash font-semibold text-[12.5px] text-gray-500 uppercase tracking-wider py-2 bg-gray-50/80 rounded-xl border border-gray-100 mb-1">
              <span>SUN</span>
              <span>MON</span>
              <span>TUE</span>
              <span>WED</span>
              <span>THU</span>
              <span>FRI</span>
              <span>SAT</span>
            </div>

            {/* Compact Calendar Grid Matrix */}
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {calendarDays.map((slot, idx) => {
                if (!slot.day) {
                  return <div key={`empty-${idx}`} className="h-11 sm:h-14" />;
                }

                const dep = slot.departure;
                const isSelected = dep && dep.id === selectedDepartureId;
                const isAvailable = dep && dep.seatsLeft > 5;
                const isFilling = dep && dep.seatsLeft > 3 && dep.seatsLeft <= 5;
                const isAlmostSold = dep && dep.seatsLeft > 0 && dep.seatsLeft <= 3;
                const isSoldOut = dep && dep.seatsLeft <= 0;

                if (!dep) {
                  return (
                    <div
                      key={idx}
                      className="h-11 sm:h-14 flex items-center justify-center text-xs font-normal text-gray-400 select-none"
                    >
                      {slot.day}
                    </div>
                  );
                }

                // Vibrant pastel badge color classes matching reference
                const colorStyles = isSelected
                  ? "border-2 border-[#0284C7] bg-[#E0F2FE] text-[#0369A1] shadow-xs ring-2 ring-[#0284C7]/20"
                  : isAlmostSold
                  ? "border border-[#FECDD3] bg-[#FFE4E6] hover:bg-[#FFD1D6] text-[#9F1239]"
                  : isFilling
                  ? "border border-[#FDE68A] bg-[#FEF3C7] hover:bg-[#FDE68A]/80 text-[#92400E]"
                  : isSoldOut
                  ? "border border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "border border-[#A7F3D0] bg-[#E8F8EE] hover:bg-[#D1F2DE] text-[#065F46]";

                const subtextColors = isSelected
                  ? "text-[#0284C7] font-semibold"
                  : isAlmostSold
                  ? "text-[#BE123C] font-medium"
                  : isFilling
                  ? "text-[#B45309] font-medium"
                  : isSoldOut
                  ? "text-gray-400"
                  : "text-[#059669] font-medium";

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDepartureId(dep.id)}
                    className={`h-11 sm:h-14 rounded-xl p-0.5 sm:p-1 flex flex-col items-center justify-center transition-all text-center cursor-pointer ${colorStyles}`}
                  >
                    <span className="font-clash font-semibold text-xs sm:text-sm leading-none">
                      {slot.day}
                    </span>
                    <span className={`text-[10px] sm:text-[11.5px] mt-0.5 leading-tight line-clamp-1 ${subtextColors}`}>
                      {isSoldOut
                        ? "Sold out"
                        : isAlmostSold
                        ? `Only ${dep.seatsLeft} left`
                        : `${dep.seatsLeft} left`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Calendar Legend Bar */}
            <div className="flex items-center justify-center gap-3 sm:gap-6 pt-3 border-t border-gray-100 text-[12.5px] font-medium text-gray-600 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] border border-emerald-300" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] border border-amber-300" />
                <span>Filling fast</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] border border-rose-300" />
                <span>Almost sold</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-gray-300 border border-gray-400" />
                <span>Sold out</span>
              </div>
            </div>
          </div>

          {/* Selected Departure Highlight Card below Calendar */}
          {selectedDeparture && (
            <div className="animate-in fade-in duration-150">
              <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-xs border-l-4 border-l-[#0084C7]">
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left: Date Block + Details */}
                  <div className="flex items-start sm:items-center gap-4 sm:gap-5 flex-1 min-w-0">
                    <div className="flex flex-col items-center shrink-0">
                      <div className="w-14 sm:w-16 rounded-xl overflow-hidden border border-blue-200 shadow-xs bg-white text-center">
                        <div className="bg-[#0084C7] text-white text-[11.5px] font-bold uppercase py-0.5 tracking-wider">
                          {selectedDeparture.monthName}
                        </div>
                        <div className="py-0.5">
                          <span className="font-clash font-semibold text-xl sm:text-2xl text-[#172B3A] block leading-tight">
                            {selectedDeparture.dayNum}
                          </span>
                          <span className="text-[10.5px] text-gray-500 font-medium block">
                            {selectedDeparture.year}
                          </span>
                        </div>
                      </div>
                      <span className="mt-1.5 text-[11.5px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                        {selectedDeparture.durationDays} days
                      </span>
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="font-clash font-semibold text-sm sm:text-base text-[#172B3A] leading-snug flex items-center gap-2 flex-wrap">
                        <span>{selectedDeparture.startFormatted}</span>
                        <span className="text-[#0084C7] text-xs">→</span>
                        <span>{selectedDeparture.endFormatted}</span>
                      </h4>

                      <div className="flex items-center gap-2.5 flex-wrap text-xs">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16582E] font-medium border border-emerald-200 text-[12.5px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#32A85A]" />
                          Available · {selectedDeparture.seatsLeft} spaces left
                        </span>
                        <span className="inline-flex items-center gap-1 text-gray-500 text-[12.5px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#32A85A]" />
                          Guaranteed to run
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[13px] text-gray-600 font-normal pt-0.5">
                        <span className="text-sm">{selectedDeparture.travelerInfo.flag}</span>
                        <span>{selectedDeparture.travelerInfo.count} going</span>
                        <span className="text-[#0084C7] hover:underline cursor-pointer ml-1">
                          see who&apos;s going &rsaquo;
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Pricing & Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between lg:justify-center gap-3.5 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <div className="text-left lg:text-right">
                      <div className="font-clash font-bold text-xl sm:text-2xl text-[#172B3A]">
                        USD {selectedDeparture.finalPrice.toLocaleString()}
                      </div>
                      {selectedDeparture.saveAmount > 0 && (
                        <div className="text-[12.5px] text-gray-400 font-normal">
                          <span className="line-through mr-1.5">
                            USD {selectedDeparture.basePrice.toLocaleString()}
                          </span>
                          <span className="text-[#E84A3B] font-semibold">
                            Save USD {selectedDeparture.saveAmount.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggle(trip.id)}
                        aria-label="Add to wishlist"
                        className="w-9 h-9 rounded-full border border-gray-200 bg-white text-gray-500 hover:text-red-500 flex items-center justify-center transition-all shadow-xs"
                      >
                        <Heart className="w-4 h-4" />
                      </button>

                      <a
                        href={`https://wa.me/${whatsappPhone}?text=Hi%2C%20I%20am%20interested%20in%20${encodeURIComponent(
                          trip.title
                        )}%20departure%20on%20${encodeURIComponent(selectedDeparture.startFormatted)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Chat on WhatsApp"
                        className="w-9 h-9 rounded-full border border-emerald-300 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center transition-all shadow-xs"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleBookNow(selectedDeparture)}
                        className="px-5 h-9 rounded-full bg-[#0084C7] hover:bg-[#0275b0] text-white font-clash font-semibold text-[13px] tracking-wide shadow-xs hover:shadow-sm transition-all"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
