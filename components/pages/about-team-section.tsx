"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, Phone, UserRound } from "lucide-react";
import { TeamMemberItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

function TeamMemberCard({ member }: { member: TeamMemberItem }) {
  const image = getImageUrl(member.image);
  const content = (
    <div className="group w-full max-w-[280px] h-full mx-auto border border-[#E1EFF9] rounded-none overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col">
      <div className="relative w-full h-56 bg-[#F0F7FB] flex items-center justify-center overflow-hidden">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={member.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <UserRound className="w-16 h-16 text-[#9DB4C4]" />
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col gap-2">
        <h3 className="font-poppins font-bold text-lg text-[#172B3A] group-hover:text-[#32A85A] transition-colors">
          {member.name}
        </h3>
        {member.designation && (
          <p className="text-xs font-semibold uppercase tracking-wide text-[#32A85A]">
            {member.designation}
          </p>
        )}
        <div className="mt-auto pt-3 space-y-1 text-xs text-[#5D7180]">
          {member.email && (
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              {member.email}
            </span>
          )}
          {member.phone && (
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              {member.phone}
            </span>
          )}
        </div>
        {member.slug && (
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F5A8F]">
            Read profile
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>
    </div>
  );

  if (!member.slug) return content;

  return (
    <Link href={`/team/${member.slug}`} className="block h-full">
      {content}
    </Link>
  );
}

interface AboutTeamSectionProps {
  initialMembers: TeamMemberItem[];
}

export function AboutTeamSection({ initialMembers }: AboutTeamSectionProps) {
  const [members, setMembers] = useState<TeamMemberItem[]>(initialMembers);

  useEffect(() => {
    // If SSR data is missing due to Vercel being blocked, fetch in browser
    if (!initialMembers || initialMembers.length === 0) {
      api
        .get<TeamMemberItem[]>("/team-members/active")
        .then((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : (res.data as { data?: TeamMemberItem[] })?.data || [];
          if (list.length > 0) setMembers(list);
        })
        .catch((err) => console.error("Client team fetch error:", err));
    }
  }, [initialMembers]);

  if (members.length === 0) return null;

  return (
    <section className="border-t border-[#E1EFF9] bg-white/60 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[40px] text-[#172B3A] tracking-tight">
            Meet Our Team
          </h2>
          <p className="text-sm sm:text-base text-[#5D7180]">
            Certified guides and experts who make every journey safe and memorable.{" "}
            <Link href="/team" className="font-semibold text-[#0F5A8F] hover:underline">
              View all profiles
            </Link>
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 justify-items-center">
          {members.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
}