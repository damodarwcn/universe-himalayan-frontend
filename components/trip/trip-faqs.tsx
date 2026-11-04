"use client";

import { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { TripFaqItem } from "@/lib/server-api";

interface TripFaqsProps {
  faqs?: TripFaqItem[];
  tripTitle?: string;
}

interface CategoryGroup {
  id: string | number;
  name: string;
  sortOrder: number;
  faqs: TripFaqItem[];
}

export function TripFaqs({ faqs, tripTitle }: TripFaqsProps) {
  // Hide section completely if no FAQs attached to this trip
  if (!faqs || faqs.length === 0) {
    return null;
  }

  // Group FAQs by category
  const categoryGroups = useMemo(() => {
    const groupsMap = new Map<string, CategoryGroup>();

    faqs.forEach((faq) => {
      const cat = faq.faq_category || faq.faqCategory;
      const catId = cat?.id ? String(cat.id) : "general";
      const catName = cat?.name?.trim() || "General";
      const sortOrder = cat?.sort_order ?? 999;

      if (!groupsMap.has(catId)) {
        groupsMap.set(catId, {
          id: catId,
          name: catName,
          sortOrder,
          faqs: [],
        });
      }

      groupsMap.get(catId)!.faqs.push(faq);
    });

    const groups = Array.from(groupsMap.values());

    // Sort categories by sort_order, then by name
    groups.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.name.localeCompare(b.name);
    });

    // Sort FAQs inside each category if sort_order exists
    groups.forEach((group) => {
      group.faqs.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    });

    return groups;
  }, [faqs]);

  // All individual FAQ IDs
  const allFaqIds = useMemo(() => faqs.map((f) => f.id), [faqs]);

  // Track which FAQs are open (default all closed matching reference design)
  const [openIds, setOpenIds] = useState<Set<number>>(() => new Set());

  const isAllExpanded =
    allFaqIds.length > 0 && allFaqIds.every((id) => openIds.has(id));

  const toggleAll = () => {
    if (isAllExpanded) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(allFaqIds));
    }
  };

  const toggleFaq = (id: number) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div id="faqs" className="font-poppins text-gray-800 scroll-mt-20">
      {/* Header with Title and EXPAND ALL / COLLAPSE ALL button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="font-clash font-bold text-xl sm:text-2xl text-gray-900 tracking-tight">
          FAQs for {tripTitle || "This Trip"}
        </h2>
        {allFaqIds.length > 0 && (
          <button
            type="button"
            onClick={toggleAll}
            className="self-start sm:self-auto uppercase tracking-wider text-[12.5px] sm:text-[13.5px] font-semibold px-4 py-1.5 rounded-full border border-gray-400 text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer select-none"
          >
            {isAllExpanded ? "COLLAPSE ALL" : "EXPAND ALL"}
          </button>
        )}
      </div>

      {/* Main Accordion Container matching reference style */}
      <div className="mt-5 border border-gray-200 rounded-none sm:rounded-md bg-white shadow-xs divide-y divide-gray-200 overflow-hidden">
        {categoryGroups.map((group) => (
          <div key={group.id} className="divide-y divide-gray-200">
            {/* Category Header with Blue Text */}
            <div className="px-5 py-3.5 sm:px-6 sm:py-4 bg-[#F8FBFC] border-b border-gray-200">
              <h3 className="font-semibold text-base sm:text-[17px] text-[#0B64A0] tracking-tight">
                {group.name}
              </h3>
            </div>

            {/* List of FAQs under this Category */}
            <div className="divide-y divide-gray-200">
              {group.faqs.map((faq) => {
                const isOpen = openIds.has(faq.id);
                return (
                  <div key={faq.id} className="bg-white transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      className="w-full px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-4 text-left transition-colors hover:bg-gray-50/70 focus:outline-hidden cursor-pointer"
                    >
                      <span className="text-[15px] sm:text-[16px] font-medium text-gray-800 hover:text-[#0B64A0] transition-colors leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 sm:px-6 sm:pb-6 text-[14.5px] sm:text-[15.5px] text-gray-600 leading-relaxed border-t border-gray-100/90 animate-in fade-in duration-150 prose prose-sm prose-slate max-w-none">
                        <div
                          dangerouslySetInnerHTML={{ __html: faq.answer || "" }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
