import Link from "next/link";
import { Headphones, Send } from "lucide-react";
import { SiteSettings } from "@/lib/server-api";

interface TopBarProps {
  settings?: SiteSettings;
}

export function TopBar({ settings = {} }: TopBarProps) {
  const email = settings.site_email?.trim() || "info@universehimayantrek@gmail.com";
  const phone = settings.site_phone?.trim() || "+977 1 4700000";

  return (
    <header className="w-full bg-gradient-to-r from-[#F4F8FB] via-[#F2FAFF] to-[rgba(74,159,211,0.08)] border-b border-[#E3F2FC] text-[#37688D] font-poppins">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 sm:h-10 lg:h-11 flex items-center justify-between gap-2 sm:gap-4 overflow-hidden">
        {/* Left: Tagline on md+ / Quick Call link on mobile */}
        <div className="flex items-center gap-2 min-w-0 shrink">
          {/* Tagline on tablet/desktop */}
          <span className="hidden md:inline-block text-[11px] font-semibold text-[#136CA7] tracking-wider uppercase truncate">
            Official Himalayan Trekking &amp; Expedition Partner
          </span>

          {/* Quick Call touch-point on mobile */}
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="md:hidden flex items-center gap-1.5 text-[11px] font-semibold text-[#136CA7] hover:underline shrink-0"
            title="Call Support"
          >
            <div className="w-5 h-5 rounded-[4px] bg-[#E3F8FA] flex items-center justify-center text-[#136CA7] shrink-0">
              <Headphones className="w-3 h-3" />
            </div>
            <span className="truncate max-w-[130px] xs:max-w-[160px]">{phone}</span>
          </a>
        </div>

        {/* Right: Support, Email & CTA */}
        <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 shrink-0 text-xs">
          {/* Customer support (visible on md+) */}
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="hidden md:flex items-center gap-2 hover:text-[#136CA7] transition-colors"
          >
            <div className="w-6 h-6 rounded-[5px] bg-[#E3F8FA] flex items-center justify-center text-[#136CA7] shrink-0">
              <Headphones className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-xs lg:text-[13px] capitalize whitespace-nowrap">
              <span className="hidden xl:inline">24/7 customer support: </span>
              <span className="font-semibold text-[#136CA7]">{phone}</span>
            </span>
          </a>

          {/* Email (compact on mobile, full on desktop) */}
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-1.5 sm:gap-2 hover:text-[#136CA7] transition-colors min-w-0"
            title={email}
          >
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-[4px] sm:rounded-[5px] bg-[#E3F8FA] flex items-center justify-center text-[#136CA7] shrink-0">
              <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </div>
            <span className="font-medium text-[11px] sm:text-xs lg:text-[13px] lowercase truncate max-w-[140px] xs:max-w-[180px] sm:max-w-[220px] lg:max-w-none">
              {email}
            </span>
          </a>

          {/* Plan Your Adventure Button (Desktop lg+) */}
          <Link
            href="/contact"
            className="hidden lg:inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#32A85A] hover:bg-[#2c9650] text-white font-semibold text-xs border border-[#7EBDE3] shadow-sm transition-all uppercase tracking-wider shrink-0"
          >
            Plan your adventure
          </Link>
        </div>
      </div>
    </header>
  );
}
