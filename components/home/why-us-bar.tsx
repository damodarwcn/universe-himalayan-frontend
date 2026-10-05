import { BadgeCheck, ShieldCheck, Users, Compass, Award, Heart, Star, MapPin, Sparkles, LucideIcon } from "lucide-react";
import { SiteSettings } from "@/lib/server-api";

interface WhyUsBarProps {
  settings?: SiteSettings;
}

const ICON_MAP: Record<string, LucideIcon> = {
  BadgeCheck,
  ShieldCheck,
  Users,
  Compass,
  Award,
  Heart,
  Star,
  MapPin,
  Sparkles,
};

export function WhyUsBar({ settings }: WhyUsBarProps) {
  let customItems: Array<{ icon: LucideIcon; title: string; desc: string }> = [];

  if (settings?.slider_items) {
    try {
      const parsed = JSON.parse(settings.slider_items);
      if (Array.isArray(parsed) && parsed.length > 0) {
        customItems = parsed.map((item: Record<string, string>, idx: number) => {
          const iconName = item.icon || "";
          const IconComponent = ICON_MAP[iconName] || [BadgeCheck, ShieldCheck, Users, Compass][idx % 4];
          return {
            icon: IconComponent,
            title: item.title || "",
            desc: item.description || "",
          };
        }).filter((item) => item.title || item.desc);
      }
    } catch {}
  }

  const defaultItems = [
    {
      icon: BadgeCheck,
      title: "Trusted by Travelers",
      desc: "We follow all safety rules and regulations for your journey.",
    },
    {
      icon: ShieldCheck,
      title: "Best Price Guarantee",
      desc: "Transparent prices with unmatched value and zero hidden fees.",
    },
    {
      icon: Users,
      title: "Experience Team",
      desc: "Certified mountain guides and high-altitude emergency medics.",
    },
    {
      icon: Compass,
      title: "Small group tours",
      desc: "Intimate, flexible itineraries designed around your pace.",
    },
  ];

  const items = customItems.length > 0 ? customItems : defaultItems;

  return (
    <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 mb-8">
      <div className="bg-[#F4FAFF] border border-[#E1EFF9] rounded-2xl sm:rounded-[20px] shadow-[0px_18px_50px_rgba(7,59,99,0.09)] p-5 sm:p-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-[#D6EAF8]">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                data-animate="why-us-item"
                className={`flex items-start gap-3.5 pt-4 sm:pt-0 ${idx !== 0 ? "sm:pl-6" : ""}`}
              >
                <div className="w-10 h-10 rounded-lg bg-[#DFF9FF] border border-[#9FEAFF] flex items-center justify-center text-[#00303E] shrink-0 shadow-xs">
                  <Icon className="w-5 h-5 text-[#173B50]" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-poppins font-bold text-xs uppercase tracking-[0.8px] text-[#173B50]">
                    {item.title}
                  </h4>
                  <p className="font-poppins text-[13px] text-[#33536C] leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
