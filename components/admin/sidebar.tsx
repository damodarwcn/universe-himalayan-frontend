"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Map,
  MapPin,
  Globe,
  Compass,
  Package,
  Users,
  UserCog,
  HelpCircle,
  FileImage,
  Image,
  Menu,
  Newspaper,
  BookOpen,
  MessageSquareQuote,
  User,
  Shield,
  Puzzle,
  Settings,
  Mountain,
  ChevronLeft,
  ChevronRight,
  FileText,
  ShieldCheck,
  CalendarCheck2,
  Mail,
  SlidersHorizontal,
  Mailbox,
  AlignLeft,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  {
    name: "Trips",
    items: [
      { name: "All Trips", href: "/admin/trips", icon: Map },
      { name: "Create Trip", href: "/admin/trips/create", icon: Map },
    ],
  },
  {
    name: "Content",
    items: [
      { name: "Destinations", href: "/admin/destinations", icon: MapPin },
      { name: "Countries", href: "/admin/countries", icon: Globe },
      { name: "Activities", href: "/admin/activities", icon: Compass },
      { name: "Equipments", href: "/admin/equipments", icon: Package },
      { name: "Group Sizes", href: "/admin/group-sizes", icon: Users },
      { name: "Pages", href: "/admin/pages", icon: FileText },
      { name: "Page Descriptions", href: "/admin/page-intros", icon: AlignLeft },
      { name: "Legal Documents", href: "/admin/legal-documents", icon: ShieldCheck },
    ],
  },
  {
    name: "Enquiries",
    items: [
      { name: "Booking Enquiries", href: "/admin/booking-enquiries", icon: CalendarCheck2 },
      { name: "Custom Trips", href: "/admin/custom-trips", icon: SlidersHorizontal },
      { name: "Contact Messages", href: "/admin/contact-messages", icon: Mail },
      { name: "Newsletter", href: "/admin/newsletter", icon: Mailbox },
    ],
  },
  {
    name: "Team",
    items: [
      { name: "Team Members", href: "/admin/team-members", icon: UserCog },
    ],
  },
  {
    name: "FAQ",
    items: [
      { name: "FAQ Categories", href: "/admin/faq-categories", icon: HelpCircle },
      { name: "FAQs", href: "/admin/faqs", icon: HelpCircle },
    ],
  },
  {
    name: "Media",
    items: [
      { name: "File Manager", href: "/admin/files", icon: FileImage },
      { name: "Sliders", href: "/admin/sliders", icon: Image },
    ],
  },
  {
    name: "Menu",
    items: [
      { name: "Menus", href: "/admin/menus", icon: Menu },
    ],
  },
  {
    name: "Blog",
    items: [
      { name: "Categories", href: "/admin/article-categories", icon: BookOpen },
      { name: "Articles", href: "/admin/articles", icon: Newspaper },
    ],
  },
  {
    name: "Reviews",
    items: [
      { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
    ],
  },
  {
    name: "System",
    items: [
      { name: "Users", href: "/admin/users", icon: User },
      { name: "Roles & Permissions", href: "/admin/roles", icon: Shield },
      { name: "Plugins", href: "/admin/plugins", icon: Puzzle },
      { name: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "flex flex-col border-r border-gray-200 bg-white h-screen sticky top-0 transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-200">
        <div className="h-8 w-8 bg-[#136ca7] rounded-[2px] flex items-center justify-center shrink-0">
          <Mountain className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold text-gray-900 truncate">Admin</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Dashboard */}
        <div className="px-3 mb-2">
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-[2px] transition-colors",
              pathname === "/admin"
                ? "bg-[#136ca7] text-white"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Dashboard</span>}
          </Link>
        </div>

        {navigation.slice(1).map((group) => (
          <div key={group.name} className="px-3 mb-4">
            {!collapsed && (
              <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {group.name}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items?.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/admin" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-[2px] transition-colors",
                      isActive
                        ? "bg-[#136ca7] text-white"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                    title={collapsed ? item.name : undefined}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-gray-200 p-3">
        <button
          onClick={onToggle}
          className="flex items-center justify-center w-full py-2 text-gray-500 hover:text-gray-700 rounded-[2px] hover:bg-gray-50 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
