"use client";

import { useState, useEffect, useMemo } from "react";
import { TripDetail } from "@/lib/server-api";

interface TripStickyNavProps {
  trip: TripDetail;
}

export function TripStickyNav({ trip }: TripStickyNavProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  // Compute available sections dynamically based on trip data
  const navSections = useMemo(() => {
    const sections: Array<{ id: string; label: string }> = [];

    // Overview & Highlights
    if (trip.trip_overview || trip.short_description || (trip.highlights && trip.highlights.length > 0)) {
      sections.push({ id: "overview", label: "Overview" });
    }

    // Daily Itinerary
    if (trip.itineraries && trip.itineraries.length > 0) {
      sections.push({ id: "itinerary", label: "Itinerary" });
    }

    // Route Map & Video (includes interactive Leaflet map if coordinates exist)
    const hasCoordinates = trip.itineraries && trip.itineraries.some((item) => item.latitude && item.longitude);
    if (trip.map_image || trip.map_url || trip.yt_vdo_url || hasCoordinates) {
      sections.push({ id: "map-video", label: "Route Map" });
    }

    // Cost Inclusions & Exclusions
    const includes = trip.servicesInclude || trip.services_include || [];
    const excludes = trip.servicesExclude || trip.services_exclude || [];
    if (includes.length > 0 || excludes.length > 0) {
      sections.push({ id: "includes-excludes", label: "Includes/Excludes" });
    }

    // Fixed Departures
    if (trip.departures && trip.departures.length > 0) {
      sections.push({ id: "departures", label: "Departures" });
    }

    // Addons
    if (trip.addons && trip.addons.length > 0) {
      sections.push({ id: "addons", label: "Add-ons" });
    }

    // Essential Info
    if (trip.essentials && trip.essentials.length > 0) {
      sections.push({ id: "essentials", label: "Essential Info" });
    }

    // Equipment
    if (trip.equipments && trip.equipments.length > 0) {
      sections.push({ id: "equipment", label: "Equipment" });
    }

    // FAQs
    if (trip.faqs && trip.faqs.length > 0) {
      sections.push({ id: "faqs", label: "FAQs" });
    }

    // Testimonials / Reviews
    if (trip.testimonials && trip.testimonials.length > 0) {
      sections.push({ id: "reviews", label: "Reviews" });
    }

    return sections;
  }, [trip]);

  // Handle Scroll Visibility & Active Spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      // Show sticky trip nav when scrolled past header area (> 300px)
      setIsVisible(scrollY >= 300);

      // Scroll Spy: identify currently visible section
      const sectionElements = navSections
        .map((s) => ({ id: s.id, el: document.getElementById(s.id) }))
        .filter((s) => s.el !== null);

      const offset = 140;
      let current = "";
      for (const section of sectionElements) {
        if (section.el) {
          const top = section.el.offsetTop - offset;
          const height = section.el.offsetHeight;
          if (scrollY >= top && scrollY < top + height) {
            current = section.id;
            break;
          }
        }
      }
      if (current) {
        setActiveSection(current);
      } else if (scrollY < (sectionElements[0]?.el?.offsetTop || 400) - offset) {
        setActiveSection(sectionElements[0]?.id || "");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [navSections]);

  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      const topOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - topOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setActiveSection(id);
    }
  };

  return (
    <div
      aria-hidden={!isVisible}
      className={`fixed top-0 left-0 right-0 z-[60] bg-white/95 backdrop-blur-md border-b border-[#E1F3EB] shadow-xs transition-all duration-300 ease-in-out font-poppins ${
        isVisible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "-translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center">
        {/* Dynamic Navigation Section Options */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1 w-full">
          {navSections.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={(e) => scrollToSection(e, sec.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-[#32A85A] text-white shadow-xs"
                    : "text-[#172B3A]/80 hover:text-[#32A85A] hover:bg-emerald-50"
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
