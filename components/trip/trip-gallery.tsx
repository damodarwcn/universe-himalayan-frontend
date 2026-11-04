"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X, Image as ImageIcon } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface TripGalleryProps {
  images?: Array<string | { id?: number; image?: string; image_path?: string; url?: string; caption?: string }>;
  featuredImage?: string;
  title: string;
}

export function TripGallery({ images, featuredImage, title }: TripGalleryProps) {
  // Consolidate images list
  const rawList: string[] = [];
  if (featuredImage) rawList.push(featuredImage);
  if (images && images.length > 0) {
    images.forEach((img) => {
      let imgUrl = "";
      if (typeof img === "string") {
        imgUrl = img;
      } else if (img && typeof img === "object") {
        imgUrl = img.image || img.image_path || img.url || "";
      }
      if (imgUrl && !rawList.includes(imgUrl)) {
        rawList.push(imgUrl);
      }
    });
  }

  // Fallback if no images
  const allImages = rawList.length > 0 ? rawList : [
    "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1400&q=85",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=85",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=85",
    "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=85",
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const openLightboxAt = (index: number) => {
    setActiveIndex(index);
    setLightboxOpen(true);
  };

  const prevImage = () => {
    setActiveIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const nextImage = () => {
    setActiveIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  const img0 = allImages[0];
  const img1 = allImages[1] || allImages[0];
  const img2 = allImages[2] || allImages[1] || allImages[0];
  const remainingCount = allImages.length > 3 ? allImages.length - 3 : 0;

  return (
    <div className="w-full">
      {/* 60 / 40 Split Grid Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 sm:gap-3.5 h-[360px] sm:h-[440px] lg:h-[500px]">
        {/* Left Side: 60% Featured Image (Col span 3 of 5) */}
        <div
          onClick={() => openLightboxAt(0)}
          className="md:col-span-3 relative h-full rounded-2xl overflow-hidden bg-gray-900 cursor-pointer group shadow-sm hover:shadow-md transition-all"
        >
          <Image
            src={getImageUrl(img0)}
            alt={`${title} - Featured Image`}
            fill
            priority
            unoptimized
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

          {/* Quick badge */}
          <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-lg bg-black/60 text-white text-[13px] font-poppins font-medium backdrop-blur-xs flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Featured View</span>
          </div>

          <div className="absolute top-4 right-4 md:hidden px-3 py-1 rounded-lg bg-black/60 text-white text-[13px] font-poppins font-medium backdrop-blur-xs">
            {allImages.length} Photos
          </div>
        </div>

        {/* Right Side: 40% with 2 Vertically Stacked Images (Col span 2 of 5) */}
        <div className="hidden md:grid md:col-span-2 grid-rows-2 gap-2.5 sm:gap-3.5 h-full">
          {/* Top Right Image */}
          <div
            onClick={() => openLightboxAt(1)}
            className="relative w-full h-full rounded-2xl overflow-hidden bg-gray-900 cursor-pointer group shadow-sm hover:shadow-md transition-all"
          >
            <Image
              src={getImageUrl(img1)}
              alt={`${title} - Photo 2`}
              fill
              unoptimized
              sizes="40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
          </div>

          {/* Bottom Right Image (with +remaining overlay if > 3 images) */}
          <div
            onClick={() => openLightboxAt(2)}
            className="relative w-full h-full rounded-2xl overflow-hidden bg-gray-900 cursor-pointer group shadow-sm hover:shadow-md transition-all"
          >
            <Image
              src={getImageUrl(img2)}
              alt={`${title} - Photo 3`}
              fill
              unoptimized
              sizes="40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Remaining Count Overlay if more than 3 images */}
            {remainingCount > 0 ? (
              <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex items-center justify-center text-white text-center transition-all group-hover:bg-black/65">
                <div className="flex flex-col items-center gap-1">
                  {/* <ImageIcon className="w-6 h-6 text-white/90" /> */}
                  <span className="font-clash font-semibold text-lg sm:text-2xl tracking-wide">
                    +{remainingCount}
                  </span>
                  <span className="text-[12.5px] sm:text-[13.5px] text-white/80 font-medium font-poppins">
                    View All {allImages.length} Photos
                  </span>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200">
          {/* Header */}
          <div className="flex items-center justify-between text-white pb-4 border-b border-white/10">
            <h3 className="font-clash font-semibold text-lg sm:text-xl truncate max-w-xl">
              {title} - Gallery ({activeIndex + 1} of {allImages.length})
            </h3>
            <button
              onClick={() => setLightboxOpen(false)}
              aria-label="Close Lightbox"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Display */}
          <div className="relative flex-1 my-4 flex items-center justify-center overflow-hidden">
            <div className="relative w-full h-full max-w-5xl max-h-[75vh]">
              <Image
                src={getImageUrl(allImages[activeIndex])}
                alt={`${title} - Preview ${activeIndex + 1}`}
                fill
                unoptimized
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {/* Modal Prev / Next */}
            <button
              onClick={prevImage}
              aria-label="Previous"
              className="absolute left-2 sm:left-6 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-black flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <button
              onClick={nextImage}
              aria-label="Next"
              className="absolute right-2 sm:right-6 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-black flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>

          {/* Lightbox Thumbnails Bottom */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto py-2">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                  activeIndex === idx ? "border-[#32A85A] scale-110" : "border-transparent opacity-50"
                }`}
              >
                <Image
                  src={getImageUrl(img)}
                  alt={`Modal Thumbnail ${idx + 1}`}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
