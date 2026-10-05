"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { SliderItem, SiteSettings, TripItem } from "@/lib/server-api";
import { Search, Loader2, MapPin, Calendar, ArrowRight, X, Mountain } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { api } from "@/lib/api";

interface HeroSectionProps {
  sliders: SliderItem[];
  settings?: SiteSettings;
}

export function HeroSection({ sliders, settings }: HeroSectionProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<TripItem[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const firstSlide = sliders?.[0];
  const title = settings?.slider_title || firstSlide?.title || "Adventure Beyond the Ordinary";
  const subtitle = settings?.slider_header_tag || firstSlide?.subtitle || "Nepal • Trekking • Climbing • Expeditions";
  const btn1Text = settings?.slider_btn1_text || firstSlide?.button_text || "Explore Treks";
  const btn1Url = settings?.slider_btn1_url || firstSlide?.link || "/trips";
  const btn2Text = settings?.slider_btn2_text || "Find next adventure";
  const btn2Url = settings?.slider_btn2_url || "/destinations";
  const searchEnabled = settings?.slider_search_enabled !== "false";

  const bgImage = getImageUrl(
    firstSlide?.image ||
      settings?.site_hero_image ||
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=90"
  );

  // Debounced search suggestions fetch
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || q.length < 2) {
      setSuggestions([]);
      setIsLoadingSuggestions(false);
      return;
    }

    setIsLoadingSuggestions(true);
    const timer = setTimeout(() => {
      api
        .get<TripItem[] | { data?: TripItem[] }>("/trips/search", { search: q, per_page: 5 })
        .then((res) => {
          let list: TripItem[] = [];
          if (Array.isArray(res.data)) {
            list = res.data;
          } else if (res.data && "data" in res.data && Array.isArray(res.data.data)) {
            list = res.data.data;
          }
          setSuggestions(list);
        })
        .catch(() => {
          setSuggestions([]);
        })
        .finally(() => {
          setIsLoadingSuggestions(false);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close suggestion dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      router.push(`/trips?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/trips");
    }
  };

  const handleSelectTrip = (slug: string) => {
    setShowSuggestions(false);
    router.push(`/trips/${slug}`);
  };

  return (
    <section className="relative w-full h-[620px] sm:h-[660px] lg:h-[700px] flex items-center overflow-hidden">
      {/* Background Image */}
      <Image
        src={bgImage}
        alt={title}
        fill
        priority
        sizes="100vw"
        className="object-cover transition-transform duration-1000 scale-105"
      />

      {/* Dark Ambient Gradient Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(3, 25, 43, 0.88) 0%, rgba(3, 25, 43, 0.55) 55%, rgba(3, 25, 43, 0.15) 100%)",
        }}
      />

      {/* Content Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10 py-12">
        <div className="max-w-2xl space-y-6">
          {/* Subtitle Badge / Tag */}
          <p className="font-poppins font-bold text-xs sm:text-[13px] tracking-[1.8px] text-[#F6FFF8] uppercase drop-shadow-sm">
            {subtitle}
          </p>

          {/* Main Hero Headline */}
          <h1 className="font-clash font-bold text-4xl sm:text-5xl lg:text-[64px] text-white leading-[1.05] tracking-tight drop-shadow-md whitespace-pre-line">
            {title}
          </h1>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              href={btn1Url}
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white hover:bg-gray-100 text-[#073B63] font-poppins font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {btn1Text}
            </Link>

            {btn2Text && (
              <Link
                href={btn2Url}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-xs font-poppins font-bold text-sm transition-all duration-200"
              >
                {btn2Text}
              </Link>
            )}
          </div>

          {/* Floating Search Bar with Live Suggestions Dropdown */}
          {searchEnabled && (
            <div ref={searchContainerRef} className="pt-4 max-w-lg relative z-30">
              <form
                onSubmit={handleSearch}
                className="flex items-center justify-between p-1.5 sm:p-2 bg-white/90 backdrop-blur-md rounded-md sm:rounded-lg shadow-2xl border border-white/50 focus-within:ring-2 focus-within:ring-[#32A85A]/60 transition-all"
              >
                <div className="relative flex-1 flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setShowSuggestions(false);
                    }}
                    placeholder="Search trip by title, destination, region..."
                    className="w-full px-3 sm:px-4 py-2 bg-transparent text-[#073B63] placeholder-[#073B63]/60 font-poppins font-medium text-sm sm:text-[15px] focus:outline-hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSuggestions([]);
                      }}
                      className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full transition-colors mr-1"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  aria-label="Search"
                  className="p-2.5 sm:p-3 bg-[#073B63] hover:bg-[#136CA7] text-white rounded-md transition-colors shrink-0 shadow-xs flex items-center justify-center min-w-[42px]"
                >
                  {isLoadingSuggestions ? (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                </button>
              </form>

              {/* Suggestions Popup Dropdown */}
              {showSuggestions && searchQuery.trim().length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-lg rounded-xl shadow-2xl border border-white/70 overflow-hidden z-50 animate-in fade-in-50 zoom-in-98 duration-150 divide-y divide-gray-100">
                  {isLoadingSuggestions && suggestions.length === 0 ? (
                    <div className="flex items-center justify-center py-6 gap-2 text-gray-500 text-xs">
                      <Loader2 className="w-4 h-4 animate-spin text-[#32A85A]" />
                      <span>Searching adventures...</span>
                    </div>
                  ) : suggestions.length > 0 ? (
                    <div className="py-1.5 max-h-[340px] overflow-y-auto">
                      <div className="px-3 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                        Suggested Treks & Expeditions
                      </div>
                      {suggestions.map((trip) => {
                        const originalPrice = Number(trip.default_price) || 0;
                        const discount = Number(trip.discount) || 0;
                        const finalPrice = discount > 0 ? originalPrice - discount : originalPrice;
                        const destinationName = trip.destination?.name;
                        const duration = trip.facts?.duration;

                        return (
                          <div
                            key={trip.id}
                            onClick={() => handleSelectTrip(trip.slug)}
                            className="flex items-center gap-3 px-3 py-2.5 hover:bg-emerald-50/70 cursor-pointer transition-colors group/item"
                          >
                            <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                              {trip.featured_image ? (
                                <Image
                                  src={getImageUrl(trip.featured_image)}
                                  alt={trip.title}
                                  fill
                                  sizes="48px"
                                  className="object-cover group-hover/item:scale-105 transition-transform"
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
                                {destinationName && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-[#136CA7]" />
                                    <span className="truncate">{destinationName}</span>
                                  </span>
                                )}
                                {duration && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-[#32A85A]" />
                                    <span>{duration}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                            {finalPrice > 0 && (
                              <div className="text-right shrink-0">
                                <span className="font-poppins font-bold text-xs text-[#073B63]">
                                  US$ {finalPrice.toLocaleString()}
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
                          className="w-full py-1.5 px-3 text-xs font-semibold text-[#32A85A] hover:text-[#288849] flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>See all results for &ldquo;{searchQuery}&rdquo;</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-gray-500">
                      No matching trips found for &ldquo;{searchQuery}&rdquo;.
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={handleSearch}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#136CA7] hover:underline"
                        >
                          <span>Search all catalog anyway</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
