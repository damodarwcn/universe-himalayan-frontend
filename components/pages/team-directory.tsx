"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, UserRound, ArrowRight } from "lucide-react";
import { TeamMemberItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface TeamDirectoryProps {
  initialMembers: TeamMemberItem[];
}

export function TeamDirectory({ initialMembers }: TeamDirectoryProps) {
  const [members, setMembers] = useState<TeamMemberItem[]>(initialMembers);

  useEffect(() => {
    if (initialMembers && initialMembers.length > 0) return;
    api
      .get<TeamMemberItem[]>("/team-members/active", { per_page: 100 })
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : (res.data as { data?: TeamMemberItem[] })?.data || [];
        setMembers(list);
      })
      .catch(() => {});
  }, [initialMembers]);

  if (members.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-[#5D7180]">
        Our team profiles are being prepared. Please check back soon.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
        {members.map((member) => {
          const image = getImageUrl(member.image);
          return (
            <Link
              key={member.id}
              href={`/team/${member.slug}`}
              className="group w-full max-w-[280px] border border-[#E1EFF9] rounded-none overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col"
            >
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
                <h2 className="font-poppins font-bold text-lg text-[#172B3A] group-hover:text-[#32A85A] transition-colors">
                  {member.name}
                </h2>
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
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F5A8F]">
                  Read profile
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
