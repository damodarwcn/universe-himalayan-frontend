"use client";

import Image from "next/image";
import { Map, Video, ExternalLink, Mountain } from "lucide-react";
import { getImageUrl } from "@/lib/utils";
import { TripItineraryItem } from "@/lib/server-api";
import dynamic from "next/dynamic";

const TripRouteMap = dynamic(
  () => import("@/components/trip/trip-route-map").then((mod) => mod.TripRouteMap),
  { ssr: false, loading: () => <div className="h-[400px] bg-gray-100 rounded-2xl animate-pulse" /> }
);

interface TripMapVideoProps {
  mapImage?: string;
  mapUrl?: string;
  ytVideoUrl?: string;
  tripTitle: string;
  itineraries?: TripItineraryItem[];
}

export function TripMapVideo({ mapImage, mapUrl, ytVideoUrl, tripTitle, itineraries }: TripMapVideoProps) {
  const hasMap = Boolean(mapImage || mapUrl);
  const hasVideo = Boolean(ytVideoUrl);
  const hasCoordinates = itineraries && itineraries.some((item) => item.latitude && item.longitude);

  const elevationData = itineraries
    ?.filter((item) => item.max_altitude)
    .sort((a, b) => a.day - b.day) || [];

  if (!hasMap && !hasVideo && !hasCoordinates) {
    return null;
  }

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

  // Precompute elevation chart data
  const maxAlt = elevationData.length > 0 ? Math.max(...elevationData.map((e) => Number(e.max_altitude) || 0)) : 0;
  const minAlt = elevationData.length > 0 ? Math.min(...elevationData.map((e) => Number(e.max_altitude) || 0)) : 0;
  const altRange = maxAlt - minAlt || 1;
  const chartWidth = elevationData.length * 80;

  const elevPoints = elevationData.map((item, idx) => {
    const x = idx * 80 + 40;
    const y = 180 - ((Number(item.max_altitude) || 0) - minAlt) / altRange * 160;
    return { x, y, day: item.day, altitude: Number(item.max_altitude) || 0 };
  });

  const linePoints = elevPoints.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = linePoints + ` ${chartWidth - 40},200 40,200`;

  return (
    <div id="map-video" className="space-y-8 font-poppins text-gray-800 scroll-mt-20">
      {/* 1. Route Map Section */}
      {hasMap && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <Map className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Route Map
            </h3>
          </div>
          <div className="relative w-full rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 shadow-xs group">
            {mapImage ? (
              <Image src={getImageUrl(mapImage)} alt={`${tripTitle} Route Map`} width={800} height={600} unoptimized sizes="(max-width: 1200px) 100vw, 800px" className="w-full h-auto max-h-[1200px] object-contain group-hover:scale-[1.02] transition-transform duration-500" />
            ) : mapUrl ? (
              <iframe src={mapUrl} title={`${tripTitle} Map`} className="w-full h-full border-0" loading="lazy" />
            ) : null}
            {mapUrl && mapImage && (
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-xs text-xs font-semibold text-[#00456C] px-3.5 py-2 rounded-xl border border-gray-200 shadow-md hover:bg-white flex items-center gap-1.5 transition-all">
                <span>Open Interactive Google Map</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* 2. Interactive Leaflet Map with Checkpoints */}
      {hasCoordinates && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <Map className="w-5 h-5 text-[#32A85A]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Interactive Route Map
            </h3>
          </div>
          <TripRouteMap itineraries={itineraries!} tripTitle={tripTitle} />
        </div>
      )}

      {/* 3. Elevation Profile */}
      {elevationData.length > 1 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <Mountain className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Elevation Profile
            </h3>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 shadow-xs">
            <div className="relative w-full h-48 sm:h-56">
              <svg viewBox={`0 0 ${chartWidth} 200`} className="w-full h-full" preserveAspectRatio="none">
                {[0, 50, 100, 150, 200].map((y) => (
                  <line key={y} x1="0" y1={y} x2={chartWidth} y2={y} stroke="#f0f0f0" strokeWidth="1" />
                ))}
                <defs>
                  <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#32A85A" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#32A85A" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <polygon points={areaPoints} fill="url(#elevGrad)" />
                <polyline points={linePoints} fill="none" stroke="#32A85A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                {elevPoints.map((p) => (
                  <g key={p.day}>
                    <circle cx={p.x} cy={p.y} r="5" fill="#32A85A" stroke="white" strokeWidth="2" />
                    <text x={p.x} y={p.y - 12} textAnchor="middle" className="text-[9px] font-semibold" fill="#172B3A">
                      {p.altitude.toLocaleString()}m
                    </text>
                    <text x={p.x} y={195} textAnchor="middle" className="text-[8px]" fill="#6b7280">
                      D{p.day}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 text-[11px] text-gray-500">
              <span>Day 1 → Day {elevationData[elevationData.length - 1]?.day}</span>
              <span className="font-semibold text-[#00456C]">Max: {maxAlt.toLocaleString()}m</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Video Preview Section */}
      {hasVideo && embedVideoUrl && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <Video className="w-5 h-5 text-[#00456C]" />
            <h3 className="font-clash font-semibold text-lg sm:text-xl text-[#172B3A] tracking-tight">
              Video Preview
            </h3>
          </div>
          <div className="relative aspect-16/9 w-full rounded-2xl overflow-hidden border border-gray-200 bg-black shadow-xs">
            <iframe src={embedVideoUrl} title={`${tripTitle} Video Preview`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full border-0" />
          </div>
        </div>
      )}
    </div>
  );
}
