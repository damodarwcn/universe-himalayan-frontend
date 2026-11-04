"use client";

import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from "react-leaflet";
import { MapPin, Mountain, Clock, Utensils, Hotel, X } from "lucide-react";
import { TripItineraryItem } from "@/lib/server-api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface TripRouteMapProps {
  itineraries: TripItineraryItem[];
  tripTitle: string;
}

function createNumberIcon(num: number, isActive: boolean): L.DivIcon {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      width: 32px; height: 32px; border-radius: 50%;
      background: ${isActive ? "#32A85A" : "#00456C"};
      color: white; display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 13px; font-family: 'Clash Display', sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3); border: 3px solid white;
      cursor: pointer; transition: transform 0.2s;
    ">${num}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -20],
  });
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  const fitted = useRef(false);
  useEffect(() => {
    if (!fitted.current && points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50] });
      fitted.current = true;
    }
  }, [map, points]);
  return null;
}

export function TripRouteMap({ itineraries, tripTitle }: TripRouteMapProps) {
  const [selectedDay, setSelectedDay] = useState<TripItineraryItem | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const checkpoints = itineraries
    .filter((item) => item.latitude && item.longitude)
    .sort((a, b) => a.day - b.day);

  if (checkpoints.length === 0) {
    return null;
  }

  const points: [number, number][] = checkpoints.map(
    (item) => [Number(item.latitude), Number(item.longitude)]
  );

  const center: [number, number] = [
    points.reduce((sum, p) => sum + p[0], 0) / points.length,
    points.reduce((sum, p) => sum + p[1], 0) / points.length,
  ];

  return (
    <div className="space-y-4">
      <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
        <MapContainer
          center={center}
          zoom={10}
          scrollWheelZoom={true}
          className="w-full h-[400px] sm:h-[500px]"
          style={{ background: "#f0f0f0" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitBounds points={points} />

          {points.length > 1 && (
            <Polyline
              positions={points}
              pathOptions={{
                color: "#32A85A",
                weight: 3,
                opacity: 0.8,
                dashArray: "8, 8",
              }}
            />
          )}

          {checkpoints.map((item) => {
            const pos: [number, number] = [Number(item.latitude), Number(item.longitude)];
            const isActive = hoveredDay === item.day || selectedDay?.day === item.day;
            return (
              <Marker
                key={item.day}
                position={pos}
                icon={createNumberIcon(item.day, isActive)}
                eventHandlers={{
                  click: () => setSelectedDay(item),
                  mouseover: () => setHoveredDay(item.day),
                  mouseout: () => setHoveredDay(null),
                }}
              >
                <Tooltip direction="top" offset={[0, -20]} opacity={1} permanent={false}>
                  <span className="font-poppins font-semibold text-[13px]">Day {item.day}: {item.title}</span>
                </Tooltip>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Detail Modal */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00456C] text-white font-clash font-bold text-sm flex items-center justify-center">
                  Day {selectedDay.day}
                </div>
                <div>
                  <h3 className="font-clash font-semibold text-base text-[#172B3A]">
                    {selectedDay.title}
                  </h3>
                  {selectedDay.location && (
                    <p className="text-[12.5px] text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {selectedDay.location}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {selectedDay.duration && (
                  <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                    <Clock className="w-4 h-4 text-[#32A85A] shrink-0" />
                    <div>
                      <span className="text-[11.5px] text-gray-400 font-medium uppercase block">Duration</span>
                      <span className="text-[13.5px] text-gray-800 font-semibold">{selectedDay.duration}</span>
                    </div>
                  </div>
                )}
                {selectedDay.meal && (
                  <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                    <Utensils className="w-4 h-4 text-[#F05A22] shrink-0" />
                    <div>
                      <span className="text-[11.5px] text-gray-400 font-medium uppercase block">Meals</span>
                      <span className="text-[13.5px] text-gray-800 font-semibold">{selectedDay.meal}</span>
                    </div>
                  </div>
                )}
                {selectedDay.accommodation && (
                  <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                    <Hotel className="w-4 h-4 text-[#00456C] shrink-0" />
                    <div>
                      <span className="text-[11.5px] text-gray-400 font-medium uppercase block">Stay</span>
                      <span className="text-[13.5px] text-gray-800 font-semibold">{selectedDay.accommodation}</span>
                    </div>
                  </div>
                )}
                {selectedDay.max_altitude && (
                  <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                    <Mountain className="w-4 h-4 text-[#00456C] shrink-0" />
                    <div>
                      <span className="text-[11.5px] text-gray-400 font-medium uppercase block">Altitude</span>
                      <span className="text-[13.5px] text-gray-800 font-semibold">{selectedDay.max_altitude} m</span>
                    </div>
                  </div>
                )}
              </div>

              {selectedDay.description && (
                <div className="prose prose-sm prose-slate max-w-none text-gray-700 leading-relaxed">
                  <div dangerouslySetInnerHTML={{ __html: selectedDay.description }} />
                </div>
              )}

              {(selectedDay.latitude || selectedDay.longitude) && (
                <div className="bg-gray-50 rounded-xl px-4 py-3 text-[12.5px] text-gray-500">
                  <span className="font-semibold">Coordinates:</span>{" "}
                  {selectedDay.latitude}, {selectedDay.longitude}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
