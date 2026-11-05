"use client";

import { useState, useEffect, useMemo } from "react";
import { ListOrdered, ChevronDown, ChevronUp, BookmarkCheck, ArrowUp } from "lucide-react";
import { TocItem } from "@/lib/toc";

interface TableOfContentsProps {
  items: TocItem[];
  activeId?: string;
  variant?: "inline" | "sticky";
  className?: string;
}

interface NumberedTocItem extends TocItem {
  numbering: string;
}

function computeNumberedToc(items: TocItem[]): NumberedTocItem[] {
  let h2Count = 0;
  let h3Count = 0;
  let h4Count = 0;

  return items.map((item) => {
    if (item.level === 1 || item.level === 2) {
      h2Count++;
      h3Count = 0;
      h4Count = 0;
      return { ...item, numbering: `${h2Count}.` };
    } else if (item.level === 3) {
      h3Count++;
      h4Count = 0;
      return {
        ...item,
        numbering: h2Count > 0 ? `${h2Count}.${h3Count}` : `${h3Count}.`,
      };
    } else {
      h4Count++;
      return {
        ...item,
        numbering:
          h2Count > 0
            ? `${h2Count}.${h3Count || 1}.${h4Count}`
            : `${h4Count}.`,
      };
    }
  });
}

export function TableOfContents({
  items,
  activeId,
  variant = "inline",
  className = "",
}: TableOfContentsProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (!items || items.length === 0) {
    return null;
  }

  const numberedItems = useMemo(() => computeNumberedToc(items), [items]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const topOffset = 90;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - topOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });

      if (window.history.pushState) {
        window.history.pushState(null, "", `#${id}`);
      }
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sticky Sidebar Variant
  if (variant === "sticky") {
    return (
      <nav
        aria-label="Table of Contents"
        className={`bg-gray-50/80 rounded-2xl border border-gray-200/80 p-5 font-poppins space-y-4 ${className}`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#EAF7EE] text-[#32A85A] flex items-center justify-center shrink-0">
              <ListOrdered className="w-4 h-4" />
            </div>
            <h3 className="font-clash font-bold text-[15px] text-[#172B3A] tracking-tight">
              Table of Contents
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-[#00456C] bg-blue-50 px-2 py-0.5 rounded-full">
            {items.length} Sections
          </span>
        </div>

        <ul className="space-y-1 max-h-[calc(100vh-220px)] overflow-y-auto pr-1 text-[13px] custom-scrollbar">
          {numberedItems.map((item) => {
            const isActive = activeId === item.id;
            const isSubItem = item.level > 2;

            return (
              <li key={item.id} className={isSubItem ? "ml-3.5" : ""}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => scrollToSection(e, item.id)}
                  className={`group flex items-start gap-2 py-1.5 px-2.5 rounded-lg transition-all ${
                    isActive
                      ? "bg-[#EAF7EE] text-[#16582E] font-semibold shadow-2xs border-l-3 border-[#32A85A]"
                      : "text-[#556977] hover:text-[#00456C] hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`text-[11.5px] font-mono shrink-0 mt-0.5 ${
                      isActive ? "text-[#32A85A] font-bold" : "text-gray-400 group-hover:text-gray-600"
                    }`}
                  >
                    {item.numbering}
                  </span>
                  <span className="leading-snug line-clamp-2">{item.text}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1 text-[11.5px]">
            <BookmarkCheck className="w-3.5 h-3.5 text-[#32A85A]" />
            Quick navigation
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#00456C] hover:text-[#32A85A] transition-colors"
          >
            <span>Top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </nav>
    );
  }

  // Inline Variant (In-content box)
  return (
    <nav
      aria-label="Table of Contents"
      className={`my-6 rounded-2xl border border-gray-200/80 bg-gray-50/70 overflow-hidden font-poppins transition-all ${className}`}
    >
      {/* Header with Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-gray-100/60 transition-colors focus:outline-hidden cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#E8F5EE] text-[#1F7A43] flex items-center justify-center shrink-0 shadow-2xs">
            <ListOrdered className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-clash font-bold text-base sm:text-[17px] text-[#172B3A] tracking-tight">
              Table of Contents
            </h3>
            <p className="text-[11.5px] text-gray-500 font-medium">
              Click any section below to jump directly to it
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block text-[11.5px] font-semibold text-[#00456C] bg-white/80 border border-gray-200/80 px-2.5 py-0.5 rounded-full shadow-2xs">
            {items.length} Sections
          </span>
          <div className="w-7 h-7 rounded-full bg-white border border-[#D5E5EE] flex items-center justify-center text-gray-600 transition-transform">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {/* Accordion Content */}
      {isOpen && (
        <div className="px-4 pb-5 pt-1 sm:px-6 sm:pb-6 border-t border-gray-200/70 bg-transparent animate-in fade-in duration-150">
          <ul className="space-y-1.5 pt-3">
            {numberedItems.map((item) => {
              const isActive = activeId === item.id;
              const isSubItem = item.level > 2;

              return (
                <li
                  key={item.id}
                  className={`${isSubItem ? "ml-4 sm:ml-6 pl-2 border-l-2 border-gray-200" : ""}`}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className={`group inline-flex items-start gap-2 py-1 px-2 rounded-lg transition-colors text-[13.5px] sm:text-[14.5px] ${
                      isActive
                        ? "text-[#16582E] font-semibold bg-[#EAF7EE]"
                        : "text-[#33475B] hover:text-[#00456C] hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`font-mono text-[12px] shrink-0 mt-0.5 ${
                        isActive ? "text-[#32A85A] font-bold" : "text-gray-400 group-hover:text-gray-600"
                      }`}
                    >
                      {item.numbering}
                    </span>
                    <span className="leading-snug">{item.text}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </nav>
  );
}

