"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, Mountain, Clock, Utensils, Hotel, MapPin, Plus, Minus } from "lucide-react";
import { TripItineraryItem } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";

interface TripItineraryAccordionProps {
  itineraries?: TripItineraryItem[];
  itineraryNote?: string;
}

export function TripItineraryAccordion({ itineraries, itineraryNote }: TripItineraryAccordionProps) {
  // Hide section completely if no itineraries configured
  if (!itineraries || itineraries.length === 0) {
    return null;
  }

  const items = itineraries;
  const [openDays, setOpenDays] = useState<number[]>([items[0]?.day || 1]);

  const toggleDay = (day: number) => {
    setOpenDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const allExpanded = openDays.length === items.length;

  const toggleAll = () => {
    if (allExpanded) {
      setOpenDays([]);
    } else {
      setOpenDays(items.map((i) => i.day));
    }
  };

  return (
    <div id="itinerary" className="space-y-6 font-poppins text-gray-800 scroll-mt-20">
      {/* Header with Expand/Collapse buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-200">
        <div>
          <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
            Detailed Daily Itinerary
          </h3>
          <p className="text-[12.5px] sm:text-[13.5px] text-gray-500 mt-0.5">
            Total {items.length} Days Itinerary · Click any day to view details &amp; day highlights
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[13px] font-semibold flex items-center gap-1.5 transition-colors shrink-0"
        >
          {allExpanded ? (
            <>
              <Minus className="w-3.5 h-3.5" />
              <span>Collapse All</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Expand All</span>
            </>
          )}
        </button>
      </div>

      {/* Accordion List */}
      <div className="space-y-3.5">
        {items.map((dayItem) => {
          const isOpen = openDays.includes(dayItem.day);
          const dayNum = String(dayItem.day).padStart(2, "0");

          return (
            <div
              key={dayItem.id || dayItem.day}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? "border-[#32A85A]/50 bg-white shadow-md"
                  : "border-gray-200 bg-white hover:border-gray-300 shadow-xs"
              }`}
            >
              {/* Day Accordion Header Button */}
              <button
                type="button"
                onClick={() => toggleDay(dayItem.day)}
                className="w-full p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 text-left transition-colors hover:bg-gray-50/50"
              >
                <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1">
                  {/* Day Badge */}
                  <div className={`px-3 py-1.5 rounded-xl font-clash font-semibold text-[13px] sm:text-sm shrink-0 uppercase tracking-wider ${
                    isOpen ? "bg-[#32A85A] text-white" : "bg-[#EBF7EF] text-[#2FA855]"
                  }`}>
                    Day {dayNum}
                  </div>

                  {/* Title */}
                  <h4 className="font-clash font-medium text-sm sm:text-base text-[#172B3A] leading-snug">
                    {dayItem.title}
                  </h4>
                </div>

                {/* Arrow Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isOpen ? "bg-gray-100 text-gray-800" : "text-gray-400"
                }`}>
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {/* Day Accordion Body */}
              {isOpen && (
                <div className="px-5 pb-5 pt-1 space-y-4 border-t border-gray-100 text-[14.5px] text-gray-700 animate-in fade-in duration-200">
                  {/* Description Paragraph */}
                  <div
                    className="leading-relaxed text-gray-700 prose prose-slate max-w-none text-[15px]"
                    dangerouslySetInnerHTML={{ __html: dayItem.description || "" }}
                  />

                  {/* Metadata card grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {dayItem.duration && (
                      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <Clock className="w-4 h-4 text-[#32A85A] shrink-0" />
                        <div>
                          <span className="text-[11.5px] text-gray-400 font-medium uppercase tracking-wider block">Duration</span>
                          <span className="text-[13.5px] text-gray-800 font-semibold">{dayItem.duration}</span>
                        </div>
                      </div>
                    )}
                    {dayItem.meal && (
                      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <Utensils className="w-4 h-4 text-[#F05A22] shrink-0" />
                        <div>
                          <span className="text-[11.5px] text-gray-400 font-medium uppercase tracking-wider block">Meals</span>
                          <span className="text-[13.5px] text-gray-800 font-semibold">{dayItem.meal}</span>
                        </div>
                      </div>
                    )}
                    {dayItem.accommodation && (
                      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <Hotel className="w-4 h-4 text-[#00456C] shrink-0" />
                        <div>
                          <span className="text-[11.5px] text-gray-400 font-medium uppercase tracking-wider block">Stay</span>
                          <span className="text-[13.5px] text-gray-800 font-semibold">{dayItem.accommodation}</span>
                        </div>
                      </div>
                    )}
                    {dayItem.max_altitude && (
                      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <Mountain className="w-4 h-4 text-[#00456C] shrink-0" />
                        <div>
                          <span className="text-[11.5px] text-gray-400 font-medium uppercase tracking-wider block">Altitude</span>
                          <span className="text-[13.5px] text-gray-800 font-semibold">{dayItem.max_altitude} m</span>
                        </div>
                      </div>
                    )}
                    {dayItem.location && (
                      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <MapPin className="w-4 h-4 text-[#F05A22] shrink-0" />
                        <div>
                          <span className="text-[11.5px] text-gray-400 font-medium uppercase tracking-wider block">Location</span>
                          <span className="text-[13.5px] text-gray-800 font-semibold">{dayItem.location}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Optional Day Photos */}
                  {dayItem.images && dayItem.images.length > 0 && (
                    <div className="pt-2 flex items-center gap-3 overflow-x-auto pb-1">
                      {dayItem.images.map((img, imgIdx) => (
                        <div
                          key={imgIdx}
                          className="relative w-44 h-28 rounded-xl overflow-hidden shrink-0 border border-gray-200"
                        >
                          <Image
                            src={getImageUrl(img.image_path)}
                            alt={img.caption || `Day ${dayItem.day} photo`}
                            fill
                            unoptimized
                            sizes="176px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Itinerary Note */}
      {itineraryNote && itineraryNote.replace(/<[^>]*>/g, "").trim() && (
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200/70 text-[13.5px] text-amber-900 leading-relaxed">
          <strong>Important Note:</strong> {itineraryNote.replace(/<[^>]*>/g, "").trim()}
        </div>
      )}
    </div>
  );
}
