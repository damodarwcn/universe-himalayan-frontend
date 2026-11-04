import { Shield, FileText, HeartPulse, Backpack, Plane, Banknote } from "lucide-react";
import { TripEssentialItem } from "@/lib/server-api";

interface TripEssentialInfoProps {
  essentials?: TripEssentialItem[];
}

export function TripEssentialInfo({ essentials }: TripEssentialInfoProps) {
  // Hide section completely if no essentials configured for this trip
  if (!essentials || essentials.length === 0) {
    return null;
  }

  const icons = [FileText, Shield, HeartPulse, Backpack, Banknote, Plane];

  const items = essentials.map((e, idx) => ({
    title: e.title,
    detail: e.detail,
    icon: icons[idx % icons.length] || FileText,
  }));

  return (
    <div id="essentials" className="space-y-6 font-poppins text-gray-800 scroll-mt-20">
      <div>
        <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
          Essential Trip Information
        </h3>
        <p className="text-[12.5px] sm:text-[13.5px] text-gray-500 mt-0.5">
          Everything you need to know before packing your bags for the Himalayas.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs hover:border-[#00456C]/40 hover:shadow-md transition-all space-y-2 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#00456C] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-clash font-medium text-sm sm:text-base text-[#172B3A] leading-snug">
                  {item.title}
                </h4>
              </div>
              <div
                className="text-[13.5px] sm:text-[14.5px] text-gray-600 leading-relaxed pl-12 prose prose-sm prose-slate max-w-none"
                dangerouslySetInnerHTML={{ __html: item.detail || "" }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
