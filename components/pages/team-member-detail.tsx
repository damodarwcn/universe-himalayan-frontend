"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, UserRound, MessageCircle, Globe } from "lucide-react";
import { TeamMemberItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface TeamMemberDetailProps {
  initialMember: TeamMemberItem | null;
  slug: string;
  otherMembers: TeamMemberItem[];
}

interface SocialLink {
  platform: string;
  url: string;
}

function normalizeSocialLinks(
  links: TeamMemberItem["social_links"]
): SocialLink[] {
  if (!links) return [];
  if (Array.isArray(links)) {
    return links
      .filter((l) => l?.url)
      .map((l) => ({ platform: l.platform || "link", url: l.url as string }));
  }
  return Object.entries(links)
    .filter(([, url]) => typeof url === "string" && url.trim() !== "")
    .map(([platform, url]) => ({ platform, url: String(url) }));
}

export function TeamMemberDetail({
  initialMember,
  slug,
  otherMembers,
}: TeamMemberDetailProps) {
  const [member, setMember] = useState<TeamMemberItem | null>(initialMember);
  const [isLoading, setIsLoading] = useState(!initialMember);

  useEffect(() => {
    if (initialMember) return;
    setIsLoading(true);
    api
      .get<TeamMemberItem>(`/team-members/slug/${slug}`)
      .then((res) => {
        const data = res.data as TeamMemberItem | { data?: TeamMemberItem };
        setMember(
          data && "data" in data && data.data ? data.data : (data as TeamMemberItem)
        );
      })
      .catch(() => setMember(null))
      .finally(() => setIsLoading(false));
  }, [initialMember, slug]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-[#5D7180]">
        Loading profile...
      </div>
    );
  }

  if (!member) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-clash font-bold text-2xl text-[#172B3A]">
          Team member not found
        </h1>
        <p className="text-sm text-[#5D7180]">
          This profile may have been moved or unpublished.
        </p>
        <Link
          href="/team"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#32A85A] hover:bg-[#288849] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to the team
        </Link>
      </div>
    );
  }

  const image = getImageUrl(member.image);
  const socials = normalizeSocialLinks(member.social_links);
  const hasBio = member.bio && member.bio.replace(/<[^>]*>/g, "").trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        href="/team"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5A8F] hover:text-[#32A85A] transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All team members
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1">
          <div className="max-w-[280px] border border-[#E1EFF9] rounded-none overflow-hidden">
            <div className="relative w-full h-64 bg-[#F0F7FB] flex items-center justify-center">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt={member.name} className="w-full h-full object-cover" />
              ) : (
                <UserRound className="w-20 h-20 text-[#9DB4C4]" />
              )}
            </div>
            <div className="p-5 space-y-3">
              {member.designation && (
                <p className="text-xs font-semibold uppercase tracking-wide text-[#32A85A]">
                  {member.designation}
                </p>
              )}
              <div className="space-y-2 text-sm">
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="flex items-center gap-2 text-[#33475B] hover:text-[#0F5A8F]"
                  >
                    <Mail className="w-4 h-4" />
                    {member.email}
                  </a>
                )}
                {member.phone && (
                  <a
                    href={`tel:${member.phone}`}
                    className="flex items-center gap-2 text-[#33475B] hover:text-[#0F5A8F]"
                  >
                    <Phone className="w-4 h-4" />
                    {member.phone}
                  </a>
                )}
                {member.whatsapp && (
                  <a
                    href={`https://wa.me/${member.whatsapp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[#33475B] hover:text-[#0F5A8F]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                )}
                {socials.map((social) => (
                  <a
                    key={`${social.platform}-${social.url}`}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[#33475B] hover:text-[#0F5A8F] capitalize"
                  >
                    <Globe className="w-4 h-4" />
                    {social.platform}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-2">
          <h1 className="font-clash font-bold text-2xl sm:text-3xl lg:text-4xl text-[#172B3A] tracking-tight">
            {member.name}
          </h1>
          {member.designation && (
            <p className="mt-1 text-sm font-semibold text-[#32A85A] uppercase tracking-wide">
              {member.designation}
            </p>
          )}

          <div className="mt-5">
            {hasBio ? (
              <div
                className="page-prose text-[#33475B] leading-relaxed text-[14px] sm:text-[15px]"
                dangerouslySetInnerHTML={{ __html: member.bio as string }}
              />
            ) : (
              <p className="text-sm text-[#5D7180]">
                This team member has not added a biography yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {otherMembers.length > 0 && (
        <section className="mt-14 border-t border-[#E1EFF9] pt-8">
          <h2 className="font-clash font-bold text-xl text-[#172B3A] mb-4">
            More of our team
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {otherMembers.map((other) => {
              const otherImage = getImageUrl(other.image);
              return (
                <Link
                  key={other.id}
                  href={`/team/${other.slug}`}
                  className="group bg-white border border-[#E1EFF9] rounded-xl p-4 flex flex-col items-center text-center hover:shadow-lg transition-all"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-[#F0F7FB] flex items-center justify-center mb-2">
                    {otherImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={otherImage} alt={other.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserRound className="w-7 h-7 text-[#9DB4C4]" />
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#172B3A] group-hover:text-[#32A85A]">
                    {other.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
