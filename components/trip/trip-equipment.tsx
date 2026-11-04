"use client";

import Image from "next/image";
import {
  Layers,
  Sparkles,
  Mountain,
  Shirt,
  Footprints,
  HeartPulse,
  Compass,
  Shield,
  Backpack,
} from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { parseEquipmentBullets } from "@/lib/equipment";

interface EquipmentItem {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  image?: string;
  is_required?: boolean;
}

interface TripEquipmentProps {
  equipments?: EquipmentItem[];
  tripTitle?: string;
}

// Icon helper based on category name
function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("general") || lower.includes("essential") || lower.includes("pack")) {
    return Backpack;
  }
  if (lower.includes("upper") || lower.includes("body") || lower.includes("jacket") || lower.includes("clothing")) {
    return Shirt;
  }
  if (lower.includes("lower") || lower.includes("feet") || lower.includes("foot") || lower.includes("boot")) {
    return Footprints;
  }
  if (lower.includes("medical") || lower.includes("first aid") || lower.includes("hygiene")) {
    return HeartPulse;
  }
  if (lower.includes("hand") || lower.includes("head") || lower.includes("accessor")) {
    return Compass;
  }
  if (lower.includes("climb") || lower.includes("gear") || lower.includes("mountain")) {
    return Mountain;
  }
  return Layers;
}

// Helper to highlight parenthetical notes in bullet text
function renderBulletText(text: string) {
  // Check if text has parenthetical notes like (We have rental...)
  const parts = text.split(/(\(.*?\))/g);
  if (parts.length === 1) {
    return <span>{text}</span>;
  }

  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("(") && part.endsWith(")")) {
          return (
            <span key={i} className="font-semibold italic text-gray-900">
              {" "}{part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

export function TripEquipment({ equipments, tripTitle }: TripEquipmentProps) {
  // Hide section completely if no equipment configured
  if (!equipments || equipments.length === 0) {
    return null;
  }

  return (
    <div id="equipment" className="space-y-8 font-poppins text-gray-800 scroll-mt-20">
      {/* 1. Header Section */}
      <div className="space-y-3 pb-2 border-b border-gray-100">
        <h3 className="font-clash font-bold text-xl sm:text-2xl text-[#172B3A] tracking-tight">
          Packing List for {tripTitle || "Your Himalayan Trek"}
        </h3>
        <p className="text-sm sm:text-[14.5px] text-gray-600 leading-relaxed">
          Here is a curated list of gear and clothing you might want to pack for your trek. Please take this as a comprehensive starting point. You will need layers of warmer clothing during cold evenings and high-altitude passes.
        </p>
      </div>

      {/* 2. Equipment Categories with Bullet Lists */}
      <div className="space-y-8">
        {equipments.map((eq, idx) => {
          const bullets = parseEquipmentBullets(eq.description);
          const IconComp = getCategoryIcon(eq.name);

          return (
            <div key={eq.id || idx} className="space-y-4">
              {/* Category Header */}
              <div className="flex items-center gap-3">
                {eq.image ? (
                  <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 border border-gray-200 shadow-xs bg-[#EFF5F8]">
                    <Image
                      src={getImageUrl(eq.image)}
                      alt={eq.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#EFF5F8] border border-[#D5E5EE] text-[#00456C] flex items-center justify-center shrink-0 shadow-xs">
                    <IconComp className="w-5 h-5" />
                  </div>
                )}

                <h4 className="font-clash font-semibold text-lg sm:text-[19px] text-[#172B3A] tracking-tight">
                  {eq.name}
                </h4>
              </div>

              {/* Bullet Points List */}
              {bullets.length > 0 ? (
                <div className="pl-1 sm:pl-2 space-y-3">
                  {bullets.map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-3 text-[14.5px] sm:text-[15.5px] text-gray-700 leading-relaxed">
                      {/* Blue Circled Arrow Bullet matching design */}
                      <svg
                        className="w-4 h-4 text-[#0066FF] shrink-0 mt-1"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="m10 8 4 4-4 4" />
                      </svg>

                      <div className="flex-1">
                        {renderBulletText(bullet)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : eq.description ? (
                <p className="text-sm text-gray-600 pl-4">{eq.description}</p>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* 3. Rental Gear Advisory Footer Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#F0F7FA] border border-[#D0E6F0] flex items-start gap-3.5 text-[13.5px] sm:text-[14.5px] text-gray-700 shadow-xs">
        <Sparkles className="w-5 h-5 text-[#00456C] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-[#00456C]">Rental Gear in Kathmandu</p>
          <p className="leading-relaxed text-gray-600">
            We provide a 75-liter duffel bag for your porter during the trek. You can also rent high-grade down jackets and four-season sleeping bags at affordable rental fees in Kathmandu before departure.
          </p>
        </div>
      </div>
    </div>
  );
}

