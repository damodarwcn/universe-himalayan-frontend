"use client";

import { useState, useRef, useEffect } from "react";
import { TestimonialItem } from "@/lib/server-api";

interface TestimonialsProps {
  testimonials: TestimonialItem[];
}

export function Testimonials({ testimonials }: TestimonialsProps) {
  // Ensure we have at least 5 testimonials for rich sliding
  const allReviews = testimonials.length >= 3 ? testimonials : [
    ...testimonials,
    {
      id: 801,
      name: "Marcus Vance",
      designation: "Adventure Photographer, UK",
      message: "The Everest High Passes trek with Universe Himalayan was life-changing. Flawless logistics, incredible guides, and memories for a lifetime.",
      rating: 5,
    },
    {
      id: 802,
      name: "Elena Rostova",
      designation: "Solo Trekker, Switzerland",
      message: "Safety and hospitality were world-class throughout the Annapurna Circuit. I felt completely looked after every single day in the mountains.",
      rating: 5,
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(3);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, allReviews.length - itemsPerView);

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <section className="w-full bg-gradient-to-b from-white/40 via-[#F2FAF5] to-[rgba(164,227,185,0.12)] py-12 sm:py-14 border-y border-[#E3F2E9] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[42px] text-[#172B3A] tracking-tight">
            Loved by Travelers Around the World
          </h2>
          <div className="flex items-center justify-center gap-2">
            <span className="font-poppins font-bold text-2xl text-[#FF721A]">
              ★★★★★
            </span>
            <span className="font-poppins font-bold text-xl text-[#172B3A]">
              4.9 / 5
            </span>
          </div>
        </div>

        {/* Sliding Carousel Track */}
        <div
          data-animate="card-grid"
          className="relative overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
            }}
          >
            {allReviews.map((rev) => (
              <div
                key={rev.id}
                className="px-3 shrink-0"
                style={{ width: `${100 / itemsPerView}%` }}
              >
                <div className="bg-[#F9FFFB] border border-[#E0F3E7] rounded-[18px] p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between space-y-4 h-full">
                  {/* 5 Stars */}
                  <div className="text-[#FF721A] text-xl font-bold tracking-widest">
                    {"★".repeat(rev.rating || 5)}
                  </div>

                  {/* Quote */}
                  <p className="font-clash font-medium text-base sm:text-lg text-[#173B50] leading-relaxed italic line-clamp-4">
                    {rev.message}
                  </p>

                  {/* Author Info */}
                  <div className="pt-2 border-t border-[#E8F5EE]">
                    <p className="font-poppins font-semibold text-xs sm:text-[13px] text-[#5D7180]">
                      {rev.name} {rev.designation ? `· ${rev.designation}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel indicator dots */}
        <div className="flex items-center justify-center gap-2 mt-10">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(Math.min(idx, maxIndex))}
              aria-label={`Slide ${idx + 1}`}
              className={`h-3 rounded-full transition-all ${
                currentIndex === idx || (idx === 2 && currentIndex >= 2)
                  ? "bg-[#32A85A] w-6"
                  : "bg-[#B7B6B6] w-3 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
