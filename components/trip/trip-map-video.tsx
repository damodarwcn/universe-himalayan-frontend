"use client";

import Image from "next/image";
import { Map, Video, ExternalLink } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface TripMapVideoProps {
  mapImage?: string;
  mapUrl?: string;
  ytVideoUrl?: string;
  tripTitle: string;
}

export function TripMapVideo({
  mapImage,
  mapUrl,
  ytVideoUrl,
  tripTitle,
}: TripMapVideoProps) {
  const hasMap = Boolean(mapImage || mapUrl);
  const hasVideo = Boolean(ytVideoUrl);

  // Hide component completely if neither map nor video exists
  if (!hasMap && !hasVideo) {
    return null;
  }

  // Parse YouTube video embed ID
  const getEmbedUrl = (url?: string) => {
    if (!url) return "";
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube-nocookie.com/embed/${match[2]}`;
    }
    return url;
  };

  const embedVideoUrl = ytVideoUrl ? getEmbedUrl(ytVideoUrl) : "";

  return (
    <div id="map-video" className="space-y-10 font-poppins text-gray-800 scroll-mt-20">
      {/* 1. Route Map Section */}
      {hasMap && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <Map className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Route Map
            </h3>
          </div>

          <div className="relative aspect-16/9 sm:aspect-21/9 w-full rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 shadow-xs group">
            {mapImage ? (
              <Image
                src={getImageUrl(mapImage)}
                alt={`${tripTitle} Route Map`}
                fill
                unoptimized
                sizes="(max-width: 1200px) 100vw, 800px"
                className="object-cover group-hover:scale-102 transition-transform duration-500"
              />
            ) : mapUrl ? (
              <iframe
                src={mapUrl}
                title={`${tripTitle} Map`}
                className="w-full h-full border-0"
                loading="lazy"
              />
            ) : null}

            {mapUrl && mapImage && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-xs text-xs font-semibold text-[#00456C] px-3.5 py-2 rounded-xl border border-gray-200 shadow-md hover:bg-white flex items-center gap-1.5 transition-all"
              >
                <span>Open Interactive Google Map</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* 2. Video Preview Section (Below Map) */}
      {hasVideo && embedVideoUrl && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <Video className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Video Preview
            </h3>
          </div>

          <div className="relative aspect-16/9 w-full rounded-2xl overflow-hidden border border-gray-200 bg-black shadow-xs">
            <iframe
              src={embedVideoUrl}
              title={`${tripTitle} Video Preview`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
