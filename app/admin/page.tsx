"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import {
  Map,
  MapPin,
  Globe,
  Users,
  Newspaper,
  MessageSquareQuote,
  TrendingUp,
  Package,
  FileText,
  ShieldCheck,
  CalendarCheck2,
  Mail,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";

interface Stats {
  trips: number;
  destinations: number;
  countries: number;
  users: number;
  articles: number;
  testimonials: number;
  activeTrips: number;
  equipments: number;
  pages: number;
  legalDocuments: number;
  bookings: number;
  customTrips: number;
  unreadMessages: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    trips: 0,
    destinations: 0,
    countries: 0,
    users: 0,
    articles: 0,
    testimonials: 0,
    activeTrips: 0,
    equipments: 0,
    pages: 0,
    legalDocuments: 0,
    bookings: 0,
    customTrips: 0,
    unreadMessages: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/admin/trips", { per_page: 1 }),
          api.get("/admin/destinations", { per_page: 1 }),
          api.get("/admin/countries", { per_page: 1 }),
          api.get("/admin/users", { per_page: 1 }),
          api.get("/admin/articles", { per_page: 1 }),
          api.get("/admin/testimonials", { per_page: 1 }),
          api.get("/admin/equipments", { per_page: 1 }),
          api.get("/admin/pages", { per_page: 1 }),
          api.get("/admin/legal-documents", { per_page: 1 }),
          api.get("/admin/bookings", { per_page: 1 }),
          api.get("/admin/custom-trip-requests", { per_page: 1 }),
          api.get("/admin/contact-messages", { per_page: 1, is_read: "0" }),
        ]);

        const get = (r: PromiseSettledResult<unknown>) =>
          r.status === "fulfilled" ? (r.value as { pagination?: { total: number } }).pagination?.total || 0 : 0;

        setStats({
          trips: get(results[0]),
          destinations: get(results[1]),
          countries: get(results[2]),
          users: get(results[3]),
          articles: get(results[4]),
          testimonials: get(results[5]),
          activeTrips: get(results[0]),
          equipments: get(results[6]),
          pages: get(results[7]),
          legalDocuments: get(results[8]),
          bookings: get(results[9]),
          customTrips: get(results[10]),
          unreadMessages: get(results[11]),
        });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Trips",
      value: stats.trips,
      icon: Map,
      href: "/admin/trips",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Destinations",
      value: stats.destinations,
      icon: MapPin,
      href: "/admin/destinations",
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Countries",
      value: stats.countries,
      icon: Globe,
      href: "/admin/countries",
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Users",
      value: stats.users,
      icon: Users,
      href: "/admin/users",
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Articles",
      value: stats.articles,
      icon: Newspaper,
      href: "/admin/articles",
      color: "text-pink-600",
      bg: "bg-pink-50",
    },
    {
      title: "Testimonials",
      value: stats.testimonials,
      icon: MessageSquareQuote,
      href: "/admin/testimonials",
      color: "text-teal-600",
      bg: "bg-teal-50",
    },
    {
      title: "Active Trips",
      value: stats.activeTrips,
      icon: TrendingUp,
      href: "/admin/trips",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Equipments",
      value: stats.equipments,
      icon: Package,
      href: "/admin/equipments",
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Pages",
      value: stats.pages,
      icon: FileText,
      href: "/admin/pages",
      color: "text-sky-600",
      bg: "bg-sky-50",
    },
    {
      title: "Legal Documents",
      value: stats.legalDocuments,
      icon: ShieldCheck,
      href: "/admin/legal-documents",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Booking Enquiries",
      value: stats.bookings,
      icon: CalendarCheck2,
      href: "/admin/booking-enquiries",
      color: "text-cyan-600",
      bg: "bg-cyan-50",
    },
    {
      title: "Custom Trips",
      value: stats.customTrips,
      icon: SlidersHorizontal,
      href: "/admin/custom-trips",
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Unread Messages",
      value: stats.unreadMessages,
      icon: Mail,
      href: "/admin/contact-messages",
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here&apos;s an overview of your platform.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link key={card.title} href={card.href}>
            <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-[2px] flex items-center justify-center ${card.bg}`}>
                    <card.icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: "Create Trip", href: "/admin/trips/create", icon: Map },
              { label: "Write Article", href: "/admin/articles", icon: Newspaper },
              { label: "Add Page", href: "/admin/pages", icon: FileText },
              { label: "Legal Docs", href: "/admin/legal-documents", icon: ShieldCheck },
              { label: "Booking Enquiries", href: "/admin/booking-enquiries", icon: CalendarCheck2 },
              { label: "Custom Trips", href: "/admin/custom-trips", icon: SlidersHorizontal },
              { label: "Contact Messages", href: "/admin/contact-messages", icon: Mail },
              { label: "Manage Users", href: "/admin/users", icon: Users },
              { label: "Settings", href: "/admin/settings", icon: Package },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-2 rounded-[2px] border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <action.icon className="h-4 w-4 text-[#136ca7]" />
                {action.label}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
