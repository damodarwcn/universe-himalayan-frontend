import { CheckCircle2, XCircle } from "lucide-react";
import { TripServiceItem } from "@/lib/server-api";

interface TripCostTableProps {
  servicesInclude?: TripServiceItem[];
  servicesExclude?: TripServiceItem[];
}

export function TripCostTable({ servicesInclude, servicesExclude }: TripCostTableProps) {
  const includeList = (servicesInclude || [])
    .map(s => typeof s === "string" ? s : (s?.service || ""))
    .filter(Boolean);

  const excludeList = (servicesExclude || [])
    .map(s => typeof s === "string" ? s : (s?.service || ""))
    .filter(Boolean);

  // Hide section if neither includes nor excludes exist
  if (includeList.length === 0 && excludeList.length === 0) {
    return null;
  }

  return (
    <div id="includes-excludes" className="space-y-6 font-poppins text-gray-800 scroll-mt-20">
      <div>
        <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
          Cost Includes &amp; Excludes
        </h3>
        <p className="text-[12.5px] sm:text-[13.5px] text-gray-500 mt-0.5">
          Clear, transparent pricing breakdown with no hidden surprises.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Included Card */}
        <div className="bg-[#F6FCF8] rounded-2xl border border-[#D5EFE0] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-[#D5EFE0]">
            <CheckCircle2 className="w-5 h-5 text-[#2FA855]" />
            <h4 className="font-clash font-semibold text-base sm:text-lg text-[#16582E]">
              What&apos;s Included in the Price
            </h4>
          </div>

          <ul className="space-y-3 text-[14.5px] text-gray-700">
            {includeList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#2FA855] font-bold mt-0.5 shrink-0">✓</span>
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Excluded Card */}
        <div className="bg-[#FFF8F7] rounded-2xl border border-[#FADCD9] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-[#FADCD9]">
            <XCircle className="w-5 h-5 text-[#E84A3B]" />
            <h4 className="font-clash font-semibold text-base sm:text-lg text-[#851C13]">
              What&apos;s Excluded in the Price
            </h4>
          </div>

          <ul className="space-y-3 text-[14.5px] text-gray-700">
            {excludeList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#E84A3B] font-bold mt-0.5 shrink-0">✕</span>
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
