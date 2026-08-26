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
  const { ids, hydrated } = useWishlistContext();
  const wishlistCount = hydrated ? ids.length : 0;
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const logoUrl = getImageUrl(settings.site_logo) || "https://universehimalayantreks.com/storage/1774959073_logo.png";
  const navItems = menuItems && menuItems.length > 0 ? menuItems : DEFAULT_MENU_ITEMS;

  return (
    <nav className="w-full bg-gradient-to-r from-[#F4F8FB]/95 via-[#F2FDF9]/95 to-[#EFFFFA]/95 backdrop-blur-md border-b border-[#E1F3EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[80px] flex items-center justify-between">
        {/* Brand Logo - Logo Only */}
        <Link href="/" className="flex items-center group py-1" aria-label={siteName}>
          {logoUrl ? (
            <div className="relative h-14 w-56 sm:h-16 sm:w-64 max-h-[70px]">
              <Image
                src={logoUrl}
                alt={siteName}
                fill
                priority
                unoptimized
                sizes="256px"
                className="object-contain object-left group-hover:scale-105 transition-transform"
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#024C79] to-[#136CA7] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Mountain className="w-8 h-8 text-[#9DE2B0]" />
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
        <div className="flex items-center gap-3">
          <Link
            href="/trips"
            aria-label="Search trips"
            className="w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-[#136CA7] shadow-xs transition-all"
          >
            <Search className="w-4 h-4" />
          </Link>

          {/* Wishlist Link with Dynamic Count Badge */}
          <Link
            href="/wishlist"
            aria-label="Saved favorites"
            className="relative w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-red-500 shadow-xs transition-all"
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
            className="lg:hidden p-2 rounded-md text-gray-700 hover:text-gray-900"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.url || "#"}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 rounded-md uppercase"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/wishlist"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between px-3 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 rounded-md uppercase"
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
              className="w-full inline-flex items-center justify-center py-2.5 rounded-full bg-[#32A85A] text-white font-bold text-sm"
            >
              Plan Your Adventure
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
