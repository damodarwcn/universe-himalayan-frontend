import type { Metadata } from "next";
import { getTeamMemberData } from "@/lib/server-api";
import { TeamMemberDetail } from "@/components/pages/team-member-detail";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface TeamMemberPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TeamMemberPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { member } = await getTeamMemberData(slug);

  if (!member) {
    return { title: "Team Member Not Found | Universe Himalayan Treks" };
  }

  return {
    title: `${member.name}${member.designation ? ` - ${member.designation}` : ""} | Universe Himalayan Treks`,
    description:
      member.bio?.replace(/<[^>]*>/g, " ").slice(0, 160) ||
      `Read about ${member.name} at Universe Himalayan Treks.`,
  };
}

export default async function TeamMemberPage({ params }: TeamMemberPageProps) {
  const { slug } = await params;
  const { member, otherMembers } = await getTeamMemberData(slug);

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      <TeamMemberDetail
        initialMember={member}
        slug={slug}
        otherMembers={otherMembers}
      />
    </div>
  );
}
