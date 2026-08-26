import { CheckCircle2, Sparkles, Layers } from "lucide-react";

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
}

export function TripEquipment({ equipments }: TripEquipmentProps) {
  // Hide section completely if no equipment configured
  if (!equipments || equipments.length === 0) {
    return null;
  }

  return (
    <div id="equipment" className="space-y-6 font-poppins text-gray-800 scroll-mt-20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#32A85A]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Recommended Equipment &amp; Packing List
            </h3>
          </div>
          <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
            Carefully curated gear list to keep you warm, dry, and safe across Himalayan wilderness trails.
          </p>
        </div>
      </div>

      {/* 2 Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipments.map((eq, idx) => (
          <div
            key={eq.id || idx}
            className="p-4 rounded-2xl border border-gray-200 bg-white hover:border-[#32A85A]/40 transition-all shadow-xs flex flex-col justify-between space-y-2.5"
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0" />
                  <h4 className="font-clash font-medium text-[13px] sm:text-sm text-[#172B3A] leading-snug">
                    {eq.name}
                  </h4>
                </div>
                {eq.is_required !== false && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                    Essential
                  </span>
                )}
              </div>
              {eq.description && (
                <p className="text-[12px] text-gray-600 leading-relaxed pl-6">
                  {eq.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-3 text-xs text-gray-700">
        <Sparkles className="w-4 h-4 text-[#00456C] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#00456C]">Rental Gear in Kathmandu:</strong> Heavy down jackets and sleeping bags can be rented at affordable rates in Thamel, Kathmandu before trip departure. Our crew inspects all rental gear for cleanliness and thermal rating.
        </p>
      </div>
    </div>
  );
}
