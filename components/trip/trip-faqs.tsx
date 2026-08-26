"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import { TripFaqItem } from "@/lib/server-api";

interface TripFaqsProps {
  faqs?: TripFaqItem[];
}

export function TripFaqs({ faqs }: TripFaqsProps) {
  // Hide section completely if no FAQs attached to this trip
  if (!faqs || faqs.length === 0) {
    return null;
  }

  const [openIds, setOpenIds] = useState<number[]>([faqs[0]?.id || 0]);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const FAQS_INITIAL_LIMIT = 10;

  const toggleFaq = (id: number) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div id="faqs" className="space-y-6 font-poppins text-gray-800 scroll-mt-20">
      <div>
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#00456C]" />
          <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
            Frequently Asked Questions
          </h3>
        </div>
        <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
          Answers to common questions about permits, fitness, food, and safety.
        </p>
      </div>

      <div className="space-y-3">
        {faqs
          .slice(0, showAllFaqs ? faqs.length : FAQS_INITIAL_LIMIT)
          .map((faq) => {
          const isOpen = openIds.includes(faq.id);
          return (
            <div
              key={faq.id}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? "border-[#00456C]/40 bg-white shadow-sm"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleFaq(faq.id)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors hover:bg-gray-50/50"
              >
                <span className="font-clash font-medium text-sm sm:text-base text-[#172B3A]">
                  {faq.question}
                </span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isOpen ? "bg-gray-100 text-gray-800" : "text-gray-400"
                }`}>
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-[13px] text-gray-600 leading-relaxed border-t border-gray-100 animate-in fade-in duration-150 prose prose-sm prose-slate max-w-none">
                  <div
                    dangerouslySetInnerHTML={{ __html: faq.answer || "" }}
                  />
                </div>
              )}
            </div>
          );
        })}

        {faqs.length > FAQS_INITIAL_LIMIT && (
          <button
            type="button"
            onClick={() => setShowAllFaqs(!showAllFaqs)}
            className="w-full mt-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-[#00456C] hover:text-[#32A85A] transition-colors py-2"
          >
            <span>{showAllFaqs ? "Show Less" : `View More (${faqs.length - FAQS_INITIAL_LIMIT})`}</span>
            {showAllFaqs ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
