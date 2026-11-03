"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { TopBar } from "./top-bar";
import { MainNav } from "./main-nav";
import { Footer } from "./footer";
import { PageIntroBanner } from "./page-intro-banner";
import { MenuItemData, SiteSettings, FooterMenus } from "@/lib/server-api";

interface PublicShellProps {
  children: React.ReactNode;
  settings: SiteSettings;
  headerMenu: MenuItemData[];
  footerMenus?: FooterMenus;
}

export function PublicShell({
  children,
  settings,
  headerMenu,
  footerMenus,
}: PublicShellProps) {
  const pathname = usePathname();
  const isAdminOrLogin = pathname.startsWith("/admin") || pathname === "/login";
  const isTripSpecificPage = pathname.startsWith("/trips/") && pathname !== "/trips";

  const [isScrolled, setIsScrolled] = useState(false);
  const [liveSettings, setLiveSettings] = useState<SiteSettings>(settings);
  const [liveMenu, setLiveMenu] = useState<MenuItemData[]>(headerMenu);
  const [liveFooterMenus, setLiveFooterMenus] = useState<FooterMenus>(footerMenus || {});

  useEffect(() => {
    // If settings or menus were empty from SSR (due to Vercel 403), fetch in browser
    if (!settings.site_logo || !headerMenu || headerMenu.length <= 1) {
      Promise.allSettled([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"}/settings/public`).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"}/menus/header`).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"}/menus/company`).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"}/menus/activities`).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"}/menus/nepal-trekking`).then(r => r.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"}/menus/top-seller-trips`).then(r => r.json()),
      ]).then(([setRes, menuRes, compRes, actRes, trekRes, topRes]) => {
        if (setRes.status === "fulfilled" && setRes.value?.data) {
          const raw = setRes.value.data;
          setLiveSettings((prev) => {
            const s: SiteSettings = { ...prev };
            if (typeof raw === "object") {
              Object.entries(raw).forEach(([k, v]) => {
                if (v && typeof v === "object" && !Array.isArray(v)) {
                  if ("value" in v && (v as { value?: unknown }).value) {
                    s[k] = String((v as { value: unknown }).value);
                  } else {
                    Object.entries(v as Record<string, unknown>).forEach(([sk, sv]) => {
                      if (sv && typeof sv === "object" && "value" in sv && (sv as { value?: unknown }).value) {
                        s[sk] = String((sv as { value: unknown }).value);
                      } else if (sv !== null && sv !== undefined && String(sv).trim() !== "") {
                        s[sk] = String(sv);
                      }
                    });
                  }
                } else if (v !== null && v !== undefined && String(v).trim() !== "") {
                  s[k] = String(v);
                }
              });
            }
            return s;
          });
        }
        if (menuRes.status === "fulfilled" && Array.isArray(menuRes.value?.data?.items) && menuRes.value.data.items.length > 0) {
          setLiveMenu(menuRes.value.data.items);
        }

        const fm: FooterMenus = { ...liveFooterMenus };
        if (compRes.status === "fulfilled" && Array.isArray(compRes.value?.data?.items) && compRes.value.data.items.length > 0) {
          fm.company = compRes.value.data.items;
        }
        if (actRes.status === "fulfilled" && Array.isArray(actRes.value?.data?.items) && actRes.value.data.items.length > 0) {
          fm.activities = actRes.value.data.items;
        }
        if (trekRes.status === "fulfilled" && Array.isArray(trekRes.value?.data?.items) && trekRes.value.data.items.length > 0) {
          fm.nepalTrekking = trekRes.value.data.items;
        }
        if (topRes.status === "fulfilled" && Array.isArray(topRes.value?.data?.items) && topRes.value.data.items.length > 0) {
          fm.topSellerTrips = topRes.value.data.items;
        }
        setLiveFooterMenus(fm);
      }).catch(() => {});
    }
  }, [settings, headerMenu]);

  useEffect(() => {
    if (!isTripSpecificPage) {
      setIsScrolled(false);
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      setIsScrolled(scrollY >= 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isTripSpecificPage]);

  if (isAdminOrLogin) {
    return <>{children}</>;
  }

  // Hide global TopBar and MainNav only when scrolled on trip specific pages
  const hideGlobalNav = isTripSpecificPage && isScrolled;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFDFD]">
      {/* TopBar: Scrolls away when scrolling down */}
      <TopBar settings={liveSettings} />

      {/* MainNav: Sticky at top-0 */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ease-in-out ${
          hideGlobalNav
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 shadow-sm"
        }`}
      >
        <MainNav menuItems={liveMenu} settings={liveSettings} />
      </header>

      <PageIntroBanner />
      <div className="flex-1 w-full">{children}</div>
      <Footer settings={liveSettings} footerMenus={liveFooterMenus} />
    </div>
  );
}
