"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { TeamMemberItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

function TeamMemberCard({ member }: { member: TeamMemberItem }) {
  const image = getImageUrl(member.image);
  const content = (
    <div className="bg-white border border-[#E1EFF9] rounded-2xl p-5 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 h-full">
      <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#DFF0FA] bg-[#F0F7FB] flex items-center justify-center mb-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={member.name} className="w-full h-full object-cover" />
        ) : (
          <UserRound className="w-10 h-10 text-[#5D7180]" />
        )}
      </div>
      <h3 className="font-poppins font-bold text-[#172B3A]">{member.name}</h3>
      {member.designation && (
        <p className="text-xs font-medium text-[#32A85A] mt-1 uppercase tracking-wide">
          {member.designation}
        </p>
      )}
      {member.email && (
        <span className="mt-2 text-xs text-[#5D7180]">
          {member.email}
        </span>
      )}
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {members.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
}