import { getHomeData } from "@/lib/server-api";
import { HomePageClient } from "@/components/home/home-page-client";

export const dynamic = "force-dynamic";
export const revalidate = 0; // Fresh dynamic data on every request

export default async function HomePage() {
  const data = await getHomeData();

  return <HomePageClient initialData={data} />;
}

