"use client";

import { use } from "react";
import TripCreatePage from "@/app/admin/trips/create/page";

export default function TripEditPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  return <TripCreatePage params={Promise.resolve({ id: resolvedParams.id })} />;
}
