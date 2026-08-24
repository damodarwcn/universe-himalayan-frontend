"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Sparkles, BookOpen, FileText } from "lucide-react";

interface TripOverviewSectionProps {
  shortDescription?: string;
  tripOverview?: string;
  moreOverview?: string;
  tripBriefing?: string;
  highlights?: Array<{ highlight: string } | string>;
}

export function TripOverviewSection({
  shortDescription,
  tripOverview,
  moreOverview,
  tripBriefing,
  highlights,
}: TripOverviewSectionProps) {
  const [showMoreOverview, setShowMoreOverview] = useState(false);

  const highlightList = (highlights || [])
    .map((h) => (typeof h === "string" ? h : h?.highlight || ""))
    .filter(Boolean);

  const hasOverview = Boolean(tripOverview?.trim());
  const hasMoreOverview = Boolean(moreOverview?.trim());
  const hasBriefing = Boolean(tripBriefing?.trim());
  const hasHighlights = highlightList.length > 0;

  // If none of these exist, do not render section
  if (!hasOverview && !hasMoreOverview && !hasBriefing && !hasHighlights) {
    return null;
  }

  return (
    <div id="overview" className="space-y-10 font-saira text-gray-800 scroll-mt-20">
      {/* 1. Trip Overview & More Overview */}
      {(hasOverview || hasMoreOverview) && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-xl sm:text-2xl text-[#172B3A] tracking-tight">
              Trip Overview
            </h3>
          </div>

          <div className="prose prose-slate max-w-none text-gray-700 leading-relaxed text-sm sm:text-base space-y-3">
            {hasOverview && (
              <div
                className="whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: tripOverview || "" }}
              />
            )}

            {/* More Overview Collapsible */}
            {hasMoreOverview && showMoreOverview && (
              <div className="pt-2 animate-in fade-in duration-300 space-y-3">
                <div
                  className="whitespace-pre-line"
                  dangerouslySetInnerHTML={{ __html: moreOverview || "" }}
                />
              </div>
            )}
          </div>

          {hasMoreOverview && (
            <button
              type="button"
              onClick={() => setShowMoreOverview(!showMoreOverview)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00456C] hover:text-[#32A85A] transition-colors pt-1"
            >
              <span>{showMoreOverview ? "Read Less" : "Read More"}</span>
              {showMoreOverview ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      )}

      {/* 2. Key Trip Highlights */}
      {hasHighlights && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#32A85A]" />
            <h3 className="font-clash font-semibold text-xl sm:text-2xl text-[#172B3A] tracking-tight">
              Key Trip Highlights
            </h3>
          </div>

          <div className="space-y-2">
            {highlightList.map((highlight, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 py-0.5"
              >
                <div className="w-2 h-2 rounded-full bg-[#32A85A] mt-2 shrink-0" />
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                  {highlight}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Trip Briefing */}
      {hasBriefing && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-xl sm:text-2xl text-[#172B3A] tracking-tight">
              Trip Briefing
            </h3>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#F0F7FA] border border-[#D0E6F0] text-gray-800 text-sm sm:text-base leading-relaxed space-y-3 prose prose-slate max-w-none shadow-xs">
            <div
              className="whitespace-pre-line"
              dangerouslySetInnerHTML={{ __html: tripBriefing || "" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
