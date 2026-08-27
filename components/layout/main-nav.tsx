"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MenuItemData, SiteSettings } from "@/lib/server-api";
import { ChevronDown, Heart, Search, Menu as MenuIcon, X, Mountain } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { useWishlistContext } from "@/lib/wishlist-context";

interface MainNavProps {
  menuItems: MenuItemData[];
  settings: SiteSettings;
}

const DEFAULT_MENU_ITEMS: MenuItemData[] = [
  { id: 1, label: "Treks", url: "/trips?type=treks" },
  { id: 2, label: "Tours", url: "/trips?type=tours" },
  { id: 3, label: "Expeditions", url: "/trips?type=expeditions" },
  { id: 4, label: "Climbing", url: "/trips?type=climbing" },
  { id: 5, label: "Travel Guide", url: "/blogs" },
  { id: 6, label: "Contact Us", url: "/contact" },
];

export function MainNav({ menuItems, settings }: MainNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileMenu, setExpandedMobileMenu] = useState<number | null>(null);
  const { ids, hydrated } = useWishlistContext();
  const wishlistCount = hydrated ? ids.length : 0;
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const logoUrl = getImageUrl(settings.site_logo) || "/logo.png";
  const navItems = menuItems && menuItems.length > 0 ? menuItems : DEFAULT_MENU_ITEMS;

  const toggleMobileSubmenu = (id: number) => {
    setExpandedMobileMenu((prev) => (prev === id ? null : id));
  };

  return (
    <nav className="w-full bg-gradient-to-r from-[#F4F8FB]/95 via-[#F2FDF9]/95 to-[#EFFFFA]/95 backdrop-blur-md border-b border-[#E1F3EB]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[64px] sm:h-[72px] lg:h-[80px] flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center group py-1 shrink-0" aria-label={siteName}>
          {logoUrl ? (
            <div className="relative h-11 w-40 xs:h-12 xs:w-48 sm:h-14 sm:w-56 lg:h-16 lg:w-64 max-h-[58px] sm:max-h-[70px]">
              <Image
                src={logoUrl}
                alt={siteName}
                fill
                priority
                unoptimized
                sizes="(max-width: 640px) 190px, 256px"
                className="object-contain object-left group-hover:scale-105 transition-transform"
              />
            </div>
          ) : (
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#024C79] to-[#136CA7] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Mountain className="w-6 h-6 sm:w-8 sm:h-8 text-[#9DE2B0]" />
            </div>
          )}
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            return (
              <div key={item.id} className="relative group">
                <Link
                  href={item.url || "#"}
                  className="flex items-center gap-1 text-[13px] font-poppins font-bold uppercase tracking-wider text-[#132B37] hover:text-[#32A85A] py-2 transition-colors"
                >
                  <span>{item.label}</span>
                  {(hasChildren || item.label.toLowerCase() === "tours" || item.label.toLowerCase() === "treks") && (
                    <ChevronDown className="w-3.5 h-3.5 text-gray-500 group-hover:text-[#32A85A] transition-transform group-hover:rotate-180" />
                  )}
                </Link>

                {hasChildren && (
                  <div className="absolute left-0 top-full hidden group-hover:block w-48 bg-white border border-gray-100 shadow-xl rounded-md py-2 z-50">
                    {item.children!.map((child) => (
                      <Link
                        key={child.id}
                        href={child.url || "#"}
                        className="block px-4 py-2 text-xs font-medium text-gray-700 hover:bg-emerald-50 hover:text-[#32A85A] transition-colors"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Search & Wishlist */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/trips"
            aria-label="Search trips"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/80 hover:bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-[#136CA7] shadow-xs transition-all"
          >
            <Search className="w-4 h-4" />
          </Link>

          {/* Wishlist Link with Dynamic Count Badge */}
          <Link
            href="/wishlist"
            aria-label="Saved favorites"
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/80 hover:bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-red-500 shadow-xs transition-all"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                wishlistCount > 0 ? "text-red-500 fill-red-500" : ""
              }`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center shadow-xs animate-in zoom-in-75 leading-none">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 sm:p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-black/5 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <MenuIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 pt-3 pb-6 space-y-2 max-h-[calc(100vh-100px)] overflow-y-auto shadow-xl">
          {navItems.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedMobileMenu === item.id;

            return (
              <div key={item.id} className="border-b border-gray-100 last:border-0 pb-1">
                <div className="flex items-center justify-between">
                  <Link
                    href={item.url || "#"}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-sm font-semibold text-gray-800 hover:text-[#32A85A] uppercase tracking-wide flex-1"
                  >
                    {item.label}
                  </Link>
                  {hasChildren && (
                    <button
                      onClick={() => toggleMobileSubmenu(item.id)}
                      className="p-2 text-gray-500 hover:text-[#32A85A]"
                      aria-label={`Toggle ${item.label} submenu`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-[#32A85A]" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {hasChildren && isExpanded && (
                  <div className="pl-4 pb-2 space-y-1 bg-gray-50/60 rounded-md mt-1 py-2">
                    {item.children!.map((child) => (
                      <Link
                        key={child.id}
                        href={child.url || "#"}
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-[#32A85A] hover:bg-emerald-50 rounded"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <Link
            href="/wishlist"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between py-2 text-sm font-semibold text-gray-800 hover:text-[#32A85A] uppercase"
          >
            <div className="flex items-center gap-2">
              <Heart
                className={`w-4 h-4 ${
                  wishlistCount > 0 ? "text-red-500 fill-red-500" : ""
                }`}
              />
              <span>Wishlist</span>
            </div>
            {wishlistCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-500 text-white font-bold text-xs">
                {wishlistCount}
              </span>
            )}
          </Link>

          <div className="pt-3">
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center py-2.5 rounded-full bg-[#32A85A] hover:bg-[#2c9650] text-white font-bold text-sm shadow-md transition-colors"
            >
              Plan Your Adventure
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
