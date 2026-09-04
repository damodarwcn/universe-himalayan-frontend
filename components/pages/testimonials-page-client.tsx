"use client";

import { useEffect, useMemo, useState } from "react";
import { Star, Quote, Search, MessageSquareQuote } from "lucide-react";
import { TestimonialItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface TestimonialsPageClientProps {
  testimonials: TestimonialItem[];
}

const inputClasses =
  "w-full h-11 pl-10 pr-3.5 rounded-full border border-gray-300 bg-white text-sm text-[#172B3A] focus:outline-hidden focus:ring-2 focus:ring-[#00456C] placeholder:text-gray-400";

export function TestimonialsPageClient({ testimonials }: TestimonialsPageClientProps) {
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<TestimonialItem[]>(testimonials);

  useEffect(() => {
    // If SSR data is missing due to Vercel being blocked, fetch in browser
    if (!testimonials || testimonials.length === 0) {
      api
        .get<TestimonialItem[]>("/testimonials/active")
        .then((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : (res.data as { data?: TestimonialItem[] })?.data || [];
          if (list.length > 0) setItems(list);
        })
        .catch((err) => console.error("Client testimonials fetch error:", err));
    }
  }, [testimonials]);

  const { filtered, average, total } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((t) => {
      const matchesRating = ratingFilter === null || (t.rating || 5) >= ratingFilter;
      const matchesQuery =
        !q ||
        (t.name || "").toLowerCase().includes(q) ||
        (t.designation || "").toLowerCase().includes(q) ||
        (t.message || "").toLowerCase().includes(q);
      return matchesRating && matchesQuery;
    });
    const avg = list.length
      ? list.reduce((sum, t) => sum + (t.rating || 5), 0) / list.length
      : 0;
    return { filtered: list, average: avg, total: list.length };
  }, [items, ratingFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16 space-y-10">
      {/* Summary + filters */}
      <div className="bg-white border border-[#E1EFF9] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-[#DFF9FF] border border-[#9FEAFF] flex items-center justify-center shrink-0">
              <MessageSquareQuote className="w-9 h-9 text-[#173B50]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-clash font-bold text-4xl text-[#172B3A]">
                  {average ? average.toFixed(1) : "—"}
                </span>
                <span className="text-[#FF721A] text-lg tracking-tight">
                  {"★".repeat(5)}
                </span>
              </div>
              <p className="text-sm text-[#5D7180] mt-0.5">
                Based on {total} traveler review{total === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-72 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, country or keyword..."
              className={inputClasses}
            />
          </div>
        </div>

        {/* Rating chips */}
        <div className="flex flex-wrap items-center gap-2.5 pt-5 mt-5 border-t border-gray-100">
          <span className="text-xs font-semibold text-[#173B50] uppercase tracking-wide mr-1">
            Filter:
          </span>
          {[
            { label: "All Reviews", value: null },
            { label: "5★ Only", value: 5 },
            { label: "4★ & Up", value: 4 },
            { label: "3★ & Up", value: 3 },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => setRatingFilter(chip.value)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                ratingFilter === chip.value
                  ? "bg-[#073B63] border-[#073B63] text-white"
                  : "bg-white border-gray-200 text-[#5D7180] hover:border-[#9FEAFF] hover:text-[#173B50]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((rev) => {
            const avatar = getImageUrl(rev.profile_pic);
            return (
              <div
                key={rev.id}
                className="bg-white border border-[#E1EFF9] rounded-2xl p-6 flex flex-col h-full hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < (rev.rating || 5)
                            ? "fill-[#FF721A] text-[#FF721A]"
                            : "text-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-[#CDEBDC]" />
                </div>

                <p className="font-clash font-medium text-[15px] text-[#173B50] leading-relaxed flex-1">
                  &ldquo;{rev.message}&rdquo;
                </p>

                <div className="pt-5 mt-5 border-t border-gray-100 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-[#F0F7FB] border border-[#DFF0FA] flex items-center justify-center shrink-0">
                    {avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatar} alt={rev.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm font-bold text-[#0F5A8F]">
                        {rev.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-poppins font-semibold text-sm text-[#172B3A] truncate">
                      {rev.name}
                    </p>
                    {rev.designation && (
                      <p className="text-xs text-[#5D7180] truncate">{rev.designation}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E1EFF9] rounded-2xl py-16 px-6 text-center space-y-3">
          <MessageSquareQuote className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="font-clash font-bold text-xl text-[#172B3A]">
            {items.length === 0 ? "No Reviews Yet" : "No Matching Reviews"}
          </h3>
          <p className="text-sm text-[#5D7180] max-w-md mx-auto leading-relaxed">
            {items.length === 0
              ? "Reviews from our travelers will appear here soon. Be among the first to experience the Himalayas with us."
              : "Try adjusting your filters or search term to find more reviews."}
          </p>
        </div>
      )}
    </div>
  );
}
