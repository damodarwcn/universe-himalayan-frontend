import { Clock, Mountain, Award, Users, Sun, Hotel, Utensils, Compass, Flag } from "lucide-react";
import { TripFactItem } from "@/lib/server-api";

interface TripFactsGridProps {
  facts?: TripFactItem;
  defaultPrice?: number;
}

export function TripFactsGrid({ facts }: TripFactsGridProps) {
  const items = [
    {
      label: "Duration",
      value: facts?.duration || "12 Days",
      icon: Clock,
      color: "text-[#00456C] bg-blue-50",
    },
    {
      label: "Max Altitude",
      value: facts?.max_altitude ? `${facts.max_altitude} m / ${Math.round(facts.max_altitude * 3.28084)} ft` : "4,130 m / 13,550 ft",
      icon: Mountain,
      color: "text-[#32A85A] bg-emerald-50",
    },
    {
      label: "Difficulty Level",
      value: facts?.difficulty || "Moderate to Strenuous",
      icon: Award,
      color: "text-[#F05A22] bg-orange-50",
    },
    {
      label: "Group Size",
      value: facts?.group_size || "Min 2 - Max 14 Pax",
      icon: Users,
      color: "text-[#00456C] bg-sky-50",
    },
    {
      label: "Best Season",
      value: facts?.best_season || "Mar - May & Sep - Nov",
      icon: Sun,
      color: "text-[#E65100] bg-amber-50",
    },
    {
      label: "Accommodation",
      value: facts?.accommodation || "Tea Houses / Mountain Lodges",
      icon: Hotel,
      color: "text-[#00456C] bg-indigo-50",
    },
    {
      label: "Meals Included",
      value: facts?.meal || "Breakfast, Lunch & Dinner on trek",
      icon: Utensils,
      color: "text-[#32A85A] bg-emerald-50",
    },
    {
      label: "Start / End Point",
      value: `${facts?.start_point || "Kathmandu"} / ${facts?.end_point || "Kathmandu"}`,
      icon: Flag,
      color: "text-[#00456C] bg-slate-100",
    },
  ];

  return (
    <div className="space-y-4 font-poppins">
      <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
        Trip Key Facts
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-gray-500 uppercase tracking-wider">
                  {item.label}
                </span>
                <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="font-poppins font-medium text-[14.5px] sm:text-[15.5px] text-[#172B3A] leading-snug">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
