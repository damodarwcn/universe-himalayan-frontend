"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SiteSettings, MenuItemData, FooterMenus } from "@/lib/server-api";
import { Phone, Mail, MapPin, Mountain } from "lucide-react";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils";
import { api } from "@/lib/api";

interface FooterProps {
  settings: SiteSettings;
  footerMenus?: FooterMenus;
}

const DEFAULT_COMPANY_ITEMS: MenuItemData[] = [
  { id: 1, label: "What to bring", url: "/what-to-bring" },
  { id: 2, label: "Nepal Trekking Season", url: "/trekking-season" },
  { id: 3, label: "Nepal at a glance", url: "/nepal-at-a-glance" },
  { id: 4, label: "About Nepal", url: "/about" },
  { id: 5, label: "Volunteering in Nepal", url: "/volunteering" },
  { id: 6, label: "Our Team", url: "/team" },
  { id: 7, label: "Travel Guide", url: "/blogs" },
];

const DEFAULT_ACTIVITIES_ITEMS: MenuItemData[] = [
  { id: 1, label: "Trekking in Nepal", url: "/trips/type/treks" },
  { id: 2, label: "Nepal tour", url: "/trips/type/tours" },
  { id: 3, label: "Nepal Hiking", url: "/trips/type/hiking" },
  { id: 4, label: "Climbing & Expedition", url: "/trips/type/climbing" },
  { id: 5, label: "Adventure sports", url: "/trips/type/adventure" },
];

const DEFAULT_NEPAL_TREKKING_ITEMS: MenuItemData[] = [
  { id: 1, label: "Everest Region", url: "/destinations/everest-region" },
  { id: 2, label: "Annapurna Region", url: "/destinations/annapurna-region" },
  { id: 3, label: "Langtang Region", url: "/destinations/langtang-region" },
  { id: 4, label: "Manaslu Region", url: "/destinations/manaslu-region" },
  { id: 5, label: "Dolpo Region", url: "/destinations/dolpo-region" },
];

const DEFAULT_TOP_SELLER_ITEMS: MenuItemData[] = [
  { id: 1, label: "Annapurna Base Camp Trek", url: "/trips/annapurna-base-camp-trek" },
  { id: 2, label: "Everest Base Camp Trek", url: "/trips/everest-base-camp-trek" },
  { id: 3, label: "Langtang Valley Trek", url: "/trips/langtang-valley-trek" },
  { id: 4, label: "Everest High Passes Trek", url: "/trips/everest-high-passes-trek" },
  { id: 5, label: "Mera Peak Climbing", url: "/trips/mera-peak-climbing" },
];

export function Footer({ settings, footerMenus }: FooterProps) {
  const [emailInput, setEmailInput] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const siteName = settings.site_name || "Universe Himalayan Treks Pvt. Ltd";
  const email = settings.site_email || "info@universehimayantrek@gmail.com";
  const phone = settings.site_phone || "+977 1 4700000";
  const address = settings.site_address || "Kathmandu, Nepal";
  const logoUrl = getImageUrl(settings.site_logo);

  const companyItems = footerMenus?.company && footerMenus.company.length > 0 ? footerMenus.company : DEFAULT_COMPANY_ITEMS;
  const activitiesItems = footerMenus?.activities && footerMenus.activities.length > 0 ? footerMenus.activities : DEFAULT_ACTIVITIES_ITEMS;
  const nepalTrekkingItems = footerMenus?.nepalTrekking && footerMenus.nepalTrekking.length > 0 ? footerMenus.nepalTrekking : DEFAULT_NEPAL_TREKKING_ITEMS;
  const topSellerItems = footerMenus?.topSellerTrips && footerMenus.topSellerTrips.length > 0 ? footerMenus.topSellerTrips : DEFAULT_TOP_SELLER_ITEMS;

  // Dynamic associations if set, otherwise fallback to standard accredited associations
  let dynamicAssociations: Array<{ name?: string; image?: string }> = [];
  if (settings.associations) {
    try {
      const parsed = typeof settings.associations === "string" ? JSON.parse(settings.associations) : settings.associations;
      if (Array.isArray(parsed) && parsed.length > 0) {
        dynamicAssociations = parsed;
      }
    } catch {
      // ignore
    }
  }

  const defaultAssociations = [
    {
      name: "Government of Nepal",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Emblem_of_Nepal.svg/200px-Emblem_of_Nepal.svg.png",
    },
    {
      name: "Nepal Tourism Board",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Nepal_Tourism_Board_logo.svg/320px-Nepal_Tourism_Board_logo.svg.png",
    },
    {
      name: "Nepal Mountaineering Association",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Flag_of_Nepal.svg/200px-Flag_of_Nepal.svg.png",
    },
    {
      name: "TAAN",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Emblem_of_Nepal.svg/200px-Emblem_of_Nepal.svg.png",
    },
    {
      name: "HRA",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Nepal_Tourism_Board_logo.svg/320px-Nepal_Tourism_Board_logo.svg.png",
    },
  ];

  const associationsToDisplay = dynamicAssociations.length > 0 ? dynamicAssociations : defaultAssociations;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setSubscribing(true);
    try {
      await api.post("/newsletter/subscribe", { email: emailInput.trim() });
      toast.success("Thank you for subscribing to our newsletter!");
      setEmailInput("");
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      toast.error(apiErr?.message || "Failed to subscribe. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="w-full bg-[#002643] text-white pt-14 border-t border-[#0b3b60]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Row: Associations & Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-6    items-start lg:items-center">
          {/* Associations */}
          <div className="lg:col-span-6 space-y-3.5">
            <h3 className="font-poppins font-medium text-[22px] text-white">
              Associations
            </h3>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {associationsToDisplay.map((assoc, idx) => (
                <div
                  key={idx}
                  className="relative w-[50px] h-[50px] rounded-full bg-white flex items-center justify-center p-1.5 shadow-md overflow-hidden hover:scale-105 transition-transform"
                  title={assoc.name || "Association"}
                >
                  <Image
                    src={getImageUrl(assoc.image) || defaultAssociations[0].image}
                    alt={assoc.name || "Association logo"}
                    width={36}
                    height={36}
                    unoptimized
                    className="object-contain max-h-[36px] max-w-[36px]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-poppins font-medium text-[22px] text-white">
              Sign up to our newsletter
            </h3>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-lg">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter email"
                className="flex-1 h-11 px-4 rounded-sm bg-white text-gray-900 placeholder:text-gray-400 font-poppins text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1E6B9E]"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="h-11 px-8 rounded-sm bg-[#1E6B9E] hover:bg-[#185a86] font-poppins font-semibold text-sm text-white transition-colors shrink-0 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {subscribing ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
            <p className="text-[11px] font-poppins text-white/70 leading-relaxed max-w-lg">
              By subscribing you agree to receive marketing emails. See how we handle your data in our{" "}
              <Link href="/privacy" className="underline hover:text-white">
                Privacy Policy (opens in new tab)
              </Link>
              . Unsubscribe any time.
            </p>
          </div>
        </div>

        {/* Middle Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm font-poppins">
          {/* Col 1: Company */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white text-base sm:text-lg">
              Company
            </h4>
            <ul className="space-y-2.5 text-white/80 font-normal">
              {companyItems.map((item) => (
                <li key={item.id}>
                  <Link href={item.url || "#"} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: Activities */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white text-base sm:text-lg">
              Activities
            </h4>
            <ul className="space-y-2.5 text-white/80 font-normal">
              {activitiesItems.map((item) => (
                <li key={item.id}>
                  <Link href={item.url || "#"} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Nepal Trekking */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white text-base sm:text-lg">
              Nepal Trekking
            </h4>
            <ul className="space-y-2.5 text-white/80 font-normal">
              {nepalTrekkingItems.map((item) => (
                <li key={item.id}>
                  <Link href={item.url || "#"} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Top Seller Trips */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white text-base sm:text-lg">
              Top Seller Trips
            </h4>
            <ul className="space-y-2.5 text-white/80 font-normal">
              {topSellerItems.map((item) => (
                <li key={item.id}>
                  <Link href={item.url || "#"} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Badges Bar */}
        <div className="pt-8 pb-10 border-t border-[#0E3D63] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-center">
          {/* 1. Logo Area */}
          <div className="flex items-center">
            {logoUrl ? (
              <div className="relative h-18 w-64 sm:h-20 sm:w-72 max-h-[88px]">
                <Image
                  src={logoUrl}
                  alt={siteName}
                  fill
                  unoptimized
                  sizes="288px"
                  className="object-contain object-left"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#136CA7] flex items-center justify-center text-white shadow-md shrink-0">
                  <Mountain className="w-7 h-7 text-[#9DE2B0]" />
                </div>
                <div className="flex flex-col">
                  <span className="font-clash font-bold text-xl text-white leading-none">
                    Universe Himalayan
                  </span>
                  <span className="font-poppins text-xs text-[#9DE2B0] tracking-wider uppercase mt-1">
                    Treks Pvt. Ltd
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 2. Call Us */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#32A85A] flex items-center justify-center text-white shrink-0 shadow-sm">
              <Phone className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-white/60 tracking-wider uppercase">
                CALL US
              </span>
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="text-sm font-semibold text-white hover:underline">
                {phone}
              </a>
            </div>
          </div>

          {/* 3. Email */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#32A85A] flex items-center justify-center text-white shrink-0 shadow-sm">
              <Mail className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-semibold text-white/60 tracking-wider uppercase">
                EMAIL
              </span>
              <a href={`mailto:${email}`} className="text-sm font-semibold text-white hover:underline truncate">
                {email}
              </a>
            </div>
          </div>

          {/* 4. Address */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#32A85A] flex items-center justify-center text-white shrink-0 shadow-sm">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-white/60 tracking-wider uppercase">
                ADDRESS
              </span>
              <span className="text-sm font-semibold text-white">
                {address}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pure White Sub-Footer Bar */}
      <div className="w-full bg-white text-[#172B3A] py-5 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[13px] font-poppins">
          {/* Left copyright & legal links */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left text-[#4A5568]">
            <span>
              © 2026 All Right Reserved. <strong className="font-semibold text-[#172B3A]">{siteName}</strong> Designed By:{" "}
              <Link href="https://webcreationnepal.com" target="_blank" className="font-medium text-[#024C79] hover:underline">
                Web Creation Nepal
              </Link>
            </span>
            <div className="hidden sm:inline-block text-gray-300">|</div>
            <div className="flex items-center gap-3 text-xs text-[#4A5568]">
              <Link href="/terms" className="hover:text-[#024C79] hover:underline">
                Terms Of Use
              </Link>
              <span>/</span>
              <Link href="/privacy" className="hover:text-[#024C79] hover:underline">
                Privacy Policy
              </Link>
              <span>/</span>
              <Link href="/faqs" className="hover:text-[#024C79] hover:underline">
                FAQs
              </Link>
            </div>
          </div>

          {/* Right Payment Gateway Badges */}
          <div className="flex items-center gap-2 shrink-0">
            {/* VISA */}
            <div className="h-7 px-2.5 bg-[#1A1F71] text-white text-[11px] font-black italic rounded flex items-center justify-center tracking-tighter shadow-xs">
              VISA
            </div>
            {/* MasterCard */}
            <div className="h-7 px-2 bg-[#252525] rounded flex items-center justify-center gap-0.5 shadow-xs">
              <div className="w-3.5 h-3.5 rounded-full bg-[#EB001B] opacity-95 -mr-1.5" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] opacity-90" />
            </div>
            {/* Discover */}
            <div className="h-7 px-2.5 bg-[#FF6000] text-white text-[10px] font-bold rounded flex items-center justify-center tracking-wider shadow-xs">
              DISCOVER
            </div>
            {/* Western Union */}
            <div className="h-7 px-2 bg-[#FFDD00] text-black text-[9px] font-extrabold rounded flex items-center justify-center leading-tight shadow-xs">
              WESTERN UNION
            </div>
            {/* PayPal */}
            <div className="h-7 px-2.5 bg-[#003087] text-white text-[11px] font-bold italic rounded flex items-center justify-center tracking-tight shadow-xs">
              PayPal
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
