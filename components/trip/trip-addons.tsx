"use client";

import { Sparkles, Check, Plus } from "lucide-react";
import { TripAddonItem } from "@/lib/server-api";

interface TripAddonsProps {
  addons?: TripAddonItem[];
  selectedAddonIds?: number[];
  onToggleAddon?: (addon: TripAddonItem) => void;
}

export function TripAddons({
  addons,
  selectedAddonIds = [],
  onToggleAddon,
}: TripAddonsProps) {
  // Do not show section if no addons configured
  if (!addons || addons.length === 0) {
    return null;
  }

  return (
    <div id="addons" className="space-y-4 font-poppins text-gray-800 scroll-mt-20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#32A85A]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Add-ons &amp; Optional Upgrades
            </h3>
          </div>
          <p className="text-[12.5px] sm:text-[13.5px] text-gray-500 mt-0.5">
            Select any optional service below to customize your trip. Price updates automatically.
          </p>
        </div>
      </div>

      {/* 1 Column Layout */}
      <div className="grid grid-cols-1 gap-3">
        {addons.map((addon, idx) => {
          const addonId = addon.id || idx + 1;
          const isSelected = selectedAddonIds.includes(addonId);
          const priceNum = Number(addon.price) || 0;

          return (
            <div
              key={addonId}
              onClick={() => onToggleAddon && onToggleAddon(addon)}
              className={`p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isSelected
                  ? "border-[#32A85A] bg-[#F4FAF6] shadow-sm"
                  : "border-gray-200 bg-white hover:border-gray-300 shadow-xs"
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-clash font-semibold text-sm text-[#172B3A]">
                    {addon.name}
                  </h4>
                  {priceNum > 0 ? (
                    <span className="font-clash font-bold text-[13px] sm:text-[14.5px] text-[#00456C] bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">
                      +US${priceNum.toLocaleString()} / person
                    </span>
                  ) : (
                    <span className="text-[12.5px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                      On Request
                    </span>
                  )}
                </div>
                {addon.description && (
                  <p className="text-[13.5px] text-gray-600 leading-relaxed whitespace-pre-line">
                    {addon.description}
                  </p>
                )}
              </div>

              {/* Action Toggle Button */}
              <div className="shrink-0 flex items-center">
                <button
                  type="button"
                  aria-label={isSelected ? "Remove add-on" : "Add add-on"}
                  className={`px-3.5 py-1.5 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 transition-all ${
                    isSelected
                      ? "bg-[#32A85A] text-white shadow-xs"
                      : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Option</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
