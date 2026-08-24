"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { TopBar } from "./top-bar";
import { MainNav } from "./main-nav";
import { Footer } from "./footer";
import { MenuItemData, SiteSettings } from "@/lib/server-api";

interface PublicShellProps {
  children: React.ReactNode;
  settings: SiteSettings;
  headerMenu: MenuItemData[];
  footerMenu?: MenuItemData[];
}

export function PublicShell({
  children,
  settings,
  headerMenu,
}: PublicShellProps) {
  const pathname = usePathname();
  const isAdminOrLogin = pathname.startsWith("/admin") || pathname === "/login";
  const isTripSpecificPage = pathname.startsWith("/trips/") && pathname !== "/trips";

  const [isScrolled, setIsScrolled] = useState(false);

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
      <div
        className={`w-full transition-all duration-300 ${
          hideGlobalNav
            ? "transform -translate-y-full opacity-0 pointer-events-none h-0 overflow-hidden"
            : "transform translate-y-0 opacity-100 h-auto"
        }`}
      >
        <TopBar settings={settings} />
        <MainNav menuItems={headerMenu} settings={settings} />
      </div>

      <div className="flex-1 w-full">{children}</div>
      <Footer settings={settings} />
    </div>
  );
}
