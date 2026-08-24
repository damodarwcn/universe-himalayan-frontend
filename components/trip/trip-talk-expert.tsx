"use client";

import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { SiteSettings } from "@/lib/server-api";

interface TripTalkExpertProps {
  settings?: SiteSettings;
  expertName?: string;
  expertPhone?: string;
  expertRole?: string;
  expertImage?: string;
}

export function TripTalkExpert({
  settings,
  expertName = "Ramchandra Jirel",
  expertPhone = "+977 984-4555766",
  expertRole = "MANAGEMENT TEAM",
  expertImage = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
}: TripTalkExpertProps) {
  const whatsappNumber = (settings?.site_whatsapp || expertPhone).replace(/[^\d+]/g, "");
  const whatsappClean = whatsappNumber.replace("+", "");

  return (
    <div className="bg-white rounded-2xl border border-gray-200/90 shadow-md p-6 font-saira space-y-4">
      {/* Title */}
      <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#00456C] tracking-tight">
        Talk to Expert
      </h3>

      <hr className="border-gray-100" />

      {/* Expert Profile Details */}
      <div className="flex items-center gap-4 pt-1">
        {/* Avatar */}
        <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md bg-gray-100">
          <Image
            src={expertImage}
            alt={expertName}
            fill
            unoptimized
            sizes="64px"
            className="object-cover"
          />
        </div>

        {/* Info */}
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-[#005B82] tracking-wider uppercase block">
            {expertRole}
          </span>
          <h4 className="font-clash font-semibold text-base text-gray-900 leading-tight">
            {expertName}
          </h4>

          {/* WhatsApp Direct Link */}
          <a
            href={`https://wa.me/${whatsappClean}?text=Hello%20${encodeURIComponent(expertName)},%20I%20have%20an%20inquiry%20regarding%20the%20trip.`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#25D366] hover:text-[#1eb855] transition-colors"
          >
            <MessageCircle className="w-4 h-4 fill-[#25D366] text-[#25D366]" />
            <span>{expertPhone}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
