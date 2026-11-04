"use client";

import Image from "next/image";
import { MessageCircle, Mail } from "lucide-react";
import { SiteSettings, TripTeamMemberItem } from "@/lib/server-api";
import { getImageUrl } from "@/lib/utils";

interface TripTalkExpertProps {
  settings?: SiteSettings;
  teamMembers?: TripTeamMemberItem[];
  tripTitle?: string;
  expertName?: string;
  expertPhone?: string;
  expertRole?: string;
  expertImage?: string;
}

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80";

function formatWhatsappNumber(rawPhone: string): string {
  let clean = rawPhone.replace(/[^\d+]/g, "").replace(/^\+/, "");
  if (clean.length === 10 && clean.startsWith("9")) {
    clean = "977" + clean;
  }
  return clean;
}

export function TripTalkExpert({
  settings,
  teamMembers,
  tripTitle,
  expertName = "Ramchandra Jirel",
  expertPhone = "+977 984-4555766",
  expertRole = "MANAGEMENT TEAM",
  expertImage = DEFAULT_AVATAR,
}: TripTalkExpertProps) {
  const activeMembers = Array.isArray(teamMembers) && teamMembers.length > 0 ? teamMembers : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/90 shadow-md p-6 font-poppins space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#00456C] tracking-tight">
          {activeMembers && activeMembers.length > 1 ? "Talk to Our Experts" : "Talk to Expert"}
        </h3>
        {activeMembers && activeMembers.length > 1 && (
          <span className="text-[13px] bg-[#00456C]/10 text-[#00456C] font-semibold px-2 py-0.5 rounded-full">
            {activeMembers.length} Experts
          </span>
        )}
      </div>

      <hr className="border-gray-100" />

      {/* Dynamic Member List or Default Expert */}
      {activeMembers ? (
        <div className="space-y-4 divide-y divide-gray-100">
          {activeMembers.map((member, idx) => {
            const name = member.name || "Trip Expert";
            const role = member.designation || "TRIP EXPERT";
            const phone = member.phone || member.whatsapp || settings?.site_whatsapp || settings?.site_phone || expertPhone;
            const whatsappClean = formatWhatsappNumber(phone);
            const avatar = member.image ? getImageUrl(member.image) : DEFAULT_AVATAR;
            const inquiryText = tripTitle
              ? `Hello ${name}, I have an inquiry regarding ${tripTitle}.`
              : `Hello ${name}, I have an inquiry regarding the trip.`;

            return (
              <div key={member.id || idx} className={`flex items-start gap-4 ${idx > 0 ? "pt-4" : "pt-1"}`}>
                {/* Avatar */}
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md bg-gray-100">
                  <Image
                    src={avatar || DEFAULT_AVATAR}
                    alt={name}
                    fill
                    unoptimized
                    sizes="64px"
                    className="object-cover"
                  />
                </div>

                {/* Info */}
                <div className="space-y-1 min-w-0 flex-1">
                  <span className="text-[12.5px] font-semibold text-[#005B82] tracking-wider uppercase block truncate">
                    {role}
                  </span>
                  <h4 className="font-clash font-semibold text-base text-gray-900 leading-tight truncate">
                    {name}
                  </h4>

                  {/* WhatsApp Direct Link */}
                  {phone && (
                    <a
                      href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(inquiryText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#25D366] hover:text-[#1eb855] transition-colors mt-0.5"
                    >
                      <MessageCircle className="w-4 h-4 fill-[#25D366] text-[#25D366] shrink-0" />
                      <span className="truncate">{phone}</span>
                    </a>
                  )}

                  {/* Secondary email link if available */}
                  {member.email && (
                    <a
                      href={`mailto:${member.email}?subject=${encodeURIComponent(tripTitle || "Trip Inquiry")}`}
                      className="flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-[#00456C] transition-colors truncate"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Fallback Default Expert */
        (() => {
          const name = settings?.expert_name || expertName;
          const role = settings?.expert_role || expertRole;
          const phone = settings?.expert_phone || settings?.site_whatsapp || settings?.site_phone || expertPhone;
          const whatsappClean = formatWhatsappNumber(phone);
          const avatar = (settings?.expert_image ? getImageUrl(settings.expert_image) : null) || expertImage || DEFAULT_AVATAR;
          const inquiryText = tripTitle
            ? `Hello ${name}, I have an inquiry regarding ${tripTitle}.`
            : `Hello ${name}, I have an inquiry regarding the trip.`;

          return (
            <div className="flex items-center gap-4 pt-1">
              {/* Avatar */}
              <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md bg-gray-100">
                <Image
                  src={avatar}
                  alt={name}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              {/* Info */}
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-[12.5px] font-semibold text-[#005B82] tracking-wider uppercase block truncate">
                  {role}
                </span>
                <h4 className="font-clash font-semibold text-base text-gray-900 leading-tight truncate">
                  {name}
                </h4>

                {/* WhatsApp Direct Link */}
                <a
                  href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(inquiryText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#25D366] hover:text-[#1eb855] transition-colors mt-0.5"
                >
                  <MessageCircle className="w-4 h-4 fill-[#25D366] text-[#25D366] shrink-0" />
                  <span className="truncate">{phone}</span>
                </a>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}
