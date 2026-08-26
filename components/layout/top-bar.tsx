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
    <header className="w-full h-11 bg-gradient-to-r from-[#F4F8FB] via-[#F2FAFF] to-[rgba(74,159,211,0.08)] border-b border-[#E3F2FC] text-[#37688D] text-xs font-poppins">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        {/* Left / Empty spacer or tagline */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-[#136CA7] tracking-wider uppercase">
            Official Himalayan Trekking &amp; Expedition Partner
          </span>
        </div>

        {/* Right Info & CTA */}
        <div className="flex items-center gap-6">
          {/* Customer support */}
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="flex items-center gap-2 hover:text-[#136CA7] transition-colors"
          >
            <div className="w-6 h-6 rounded-[5px] bg-[#E3F8FA] flex items-center justify-center text-[#136CA7]">
              <Headphones className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-[13px] capitalize">24/7 customer support</span>
          </a>

          {/* Email */}
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-2 hover:text-[#136CA7] transition-colors"
          >
            <div className="w-6 h-6 rounded-[5px] bg-[#E3F8FA] flex items-center justify-center text-[#136CA7]">
              <Send className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-[13px] lowercase">{email}</span>
          </a>

          {/* Plan Your Adventure Button */}
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#32A85A] hover:bg-[#2c9650] text-white font-semibold text-xs border border-[#7EBDE3] shadow-sm transition-all uppercase tracking-wider"
          >
            Plan your adventure
          </Link>
        </div>
      </div>
    </header>
  );
}
