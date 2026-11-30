"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Plus, Minus, Calendar as CalendarIcon, CheckCircle2, ShieldCheck, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { TripDetail } from "@/lib/server-api";
import { useWishlistContext } from "@/lib/wishlist-context";

interface TripBookingCardProps {
  trip: TripDetail;
  selectedAddons?: Array<{ id?: number; name: string; description?: string; price?: string | number }>;
}

export function TripBookingCard({ trip, selectedAddons = [] }: TripBookingCardProps) {
  const defaultPrice = trip.default_price || 1500;
  const discountPercent = trip.discount || 0;
  const discountAmount = discountPercent > 0 ? (defaultPrice * discountPercent) / 100 : 0;
  const finalPerPersonPrice = discountAmount > 0 ? defaultPrice - discountAmount : defaultPrice;

  const { toggle, has, hydrated } = useWishlistContext();
  const isWishlisted = hydrated && has(trip.id);

  const [travelers, setTravelers] = useState(1);
  const [departureDate, setDepartureDate] = useState("");
  const [showGroupPrice, setShowGroupPrice] = useState(false);
  const [modalType, setModalType] = useState<"book" | "availability" | "inquiry" | null>(null);

  // Form states for booking/inquiry modals
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const groupSizes = (trip.group_sizes || trip.groupSizes || []).slice().sort((a, b) => {
    if (a.sort_order !== undefined && b.sort_order !== undefined && a.sort_order !== b.sort_order) {
      return a.sort_order - b.sort_order;
    }
    const minA = a.min_size ?? a.min_pax ?? 0;
    const minB = b.min_size ?? b.min_pax ?? 0;
    return minA - minB;
  });

  // Find applicable group size tier based on current traveler count
  const matchedTier = groupSizes.find((gs) => {
    const min = gs.min_size ?? gs.min_pax;
    const max = gs.max_size ?? gs.max_pax;
    if (min !== undefined && max !== undefined) {
      return travelers >= min && travelers <= max;
    }
    if (min !== undefined) return travelers >= min;
    return false;
  });

  const tierPrice = matchedTier ? Number(matchedTier.pivot?.price ?? matchedTier.price ?? 0) : 0;
  const applicablePerPersonPrice = tierPrice > 0 ? tierPrice : finalPerPersonPrice;

  const addonsTotalPerPerson = selectedAddons.reduce((sum, a) => sum + (Number(a.price) || 0), 0);
  const baseTotal = applicablePerPersonPrice * travelers;
  const addonsTotal = addonsTotalPerPerson * travelers;
  const totalPrice = baseTotal + addonsTotal;

  const handleIncrement = () => setTravelers((prev) => prev + 1);
  const handleDecrement = () => setTravelers((prev) => (prev > 1 ? prev - 1 : 1));

  const toggleWishlist = () => {
    toggle(trip.id);
    toast.success(isWishlisted ? "Removed from wishlist" : "Saved to your wishlist!");
  };

  const handleAction = (type: "book" | "availability" | "inquiry") => {
    setModalType(type);
  };

  const goCustomize = () => {
    router.push(`/customize-trip?trip=${encodeURIComponent(trip.slug)}`);
  };

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Request submitted successfully! Our Himalayan travel expert will contact you shortly.");
    setModalType(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  const router = useRouter();

  // Redirect to the booking page carrying the currently selected trip details
  const goBooking = () => {
    const params = new URLSearchParams();
    params.set("trip", trip.slug);
    if (departureDate) params.set("date", departureDate);
    if (travelers > 1) params.set("travelers", String(travelers));
    const addonIds = selectedAddons
      .map((a) => a.id)
      .filter((id): id is number => typeof id === "number" && !Number.isNaN(id));
    if (addonIds.length) params.set("addons", addonIds.join(","));
    router.push(`/booking?${params.toString()}`);
  };

  return (
    <div id="booking-card-container" className="relative bg-white rounded-2xl border border-gray-200/90 shadow-lg p-6 font-poppins space-y-5">
      {/* Top Right Discount Badge */}
      {discountPercent > 0 && (
        <div className="absolute -top-3.5 right-6 bg-[#E84A3B] text-white text-[13px] font-bold px-3 py-1 rounded-full shadow-md tracking-wider">
          {discountPercent}% OFF
        </div>
      )}

      {/* Price Header */}
      <div className="flex items-start justify-between gap-4 pt-1">
        <div>
          <span className="text-[13px] text-gray-500 font-medium block">Price from:</span>
          <div className="flex items-baseline gap-2.5 mt-0.5">
            {discountPercent > 0 && (
              <span className="text-base sm:text-lg font-semibold text-gray-400 line-through">
                US${defaultPrice.toLocaleString()}
              </span>
            )}
            <span className="font-clash font-bold text-2xl sm:text-3xl text-[#00456C]">
              US${finalPerPersonPrice.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Wishlist Heart Button */}
        <button
          onClick={toggleWishlist}
          aria-label="Add to wishlist"
          className={`w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center transition-all ${
            isWishlisted ? "bg-red-50 text-red-500 border-red-200" : "bg-white text-gray-500 hover:text-red-500"
          }`}
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? "fill-red-500" : ""}`} />
        </button>
      </div>

      {/* We offer group price Toggle Box */}
      {groupSizes.length > 0 && (
        <div className="rounded-xl border border-gray-200 overflow-hidden bg-gray-50/50">
          <button
            type="button"
            onClick={() => setShowGroupPrice(!showGroupPrice)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold text-gray-800 hover:bg-gray-100/70 transition-colors"
          >
            <span>We offer group price</span>
            <span className="text-[#F05A22] text-base font-bold">
              {showGroupPrice ? "−" : "+"}
            </span>
          </button>

          {showGroupPrice && (
            <div className="p-3.5 bg-white border-t border-gray-200 text-[13.5px] space-y-2">
              {groupSizes.map((gs, idx) => {
                const rawPrice = Number(gs.pivot?.price ?? gs.price ?? 0);
                const displayPrice = rawPrice > 0 ? rawPrice : finalPerPersonPrice;
                const isFirst = idx === 0;
                const isLast = idx === groupSizes.length - 1;
                const isCurrent = matchedTier?.id === gs.id;
                const rawName = (gs.name || "").trim();
                const displayName = rawName.endsWith(":") ? rawName : `${rawName}:`;

                return (
                  <div
                    key={gs.id || idx}
                    className={`flex justify-between py-1 transition-colors ${
                      !isLast ? "border-b border-gray-100" : ""
                    } ${isCurrent ? "font-semibold text-gray-900" : ""}`}
                  >
                    <span className={isCurrent ? "text-[#00456C] font-semibold" : "text-gray-600"}>
                      {displayName}
                    </span>
                    <span
                      className={`font-bold ${
                        isCurrent
                          ? "text-[#00456C]"
                          : isFirst
                          ? "text-gray-900"
                          : "text-[#32A85A]"
                      }`}
                    >
                      US${displayPrice.toLocaleString()} / person
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Departure Date Picker */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-semibold text-gray-700 block">
          Departure Date
        </label>
        <div className="relative">
          <input
            type="date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-800 focus:ring-2 focus:ring-[#00456C] focus:outline-hidden"
          />
        </div>
      </div>

      {/* Selected Add-ons Breakdown Badge */}
      {selectedAddons.length > 0 && (
        <div className="p-3 bg-emerald-50/80 border border-emerald-200/90 rounded-xl text-[13px] space-y-1.5 animate-in fade-in duration-200">
          <div className="flex items-center justify-between font-semibold text-[#16582E]">
            <span>Included Add-ons ({selectedAddons.length}):</span>
            <span>+US${addonsTotal.toLocaleString()}</span>
          </div>
          <ul className="text-[12.5px] text-gray-700 space-y-0.5 pl-3 list-disc">
            {selectedAddons.map((a, i) => (
              <li key={i} className="truncate">
                {a.name} ({Number(a.price) > 0 ? `+US$${Number(a.price).toLocaleString()} × ${travelers}` : "On Request"})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* No. of Traveler & Total Price Row */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-semibold text-gray-700">
            No. of Traveler
          </label>
          <span className="text-[13px] text-gray-500 font-medium">Total Price</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          {/* Minus - Count - Plus counter */}
          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden h-11 bg-white">
            <button
              type="button"
              onClick={handleDecrement}
              aria-label="Decrease traveler count"
              className="w-10 h-full flex items-center justify-center hover:bg-gray-100 text-gray-600 border-r border-gray-200 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-12 text-center text-sm font-bold text-gray-800">
              {travelers}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              aria-label="Increase traveler count"
              className="w-10 h-full flex items-center justify-center hover:bg-gray-100 text-gray-600 border-l border-gray-200 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Computed Total Price */}
          <div className="text-right">
            <span className="font-clash font-bold text-2xl text-[#00456C]">
              US${totalPrice.toLocaleString()}
            </span>
            {addonsTotal > 0 && (
              <span className="text-[11.5px] text-gray-500 block">
                (Base: ${baseTotal.toLocaleString()} + Addons: ${addonsTotal.toLocaleString()})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons Grid */}
      <div className="space-y-2 pt-1">
        {/* Row 1: BOOK NOW & CUSTOMIZE TRIP */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={goBooking}
            className="w-full h-9 sm:h-10 px-2 rounded-lg bg-[#32A85A] hover:bg-[#288849] text-white font-poppins font-semibold text-[13px] uppercase tracking-wider shadow-xs hover:shadow-sm transition-all"
          >
            BOOK NOW
          </button>
          <button
            type="button"
            onClick={goCustomize}
            className="w-full h-9 sm:h-10 px-2 rounded-lg bg-white hover:bg-[#E8F6EE] text-[#1F7A43] border border-[#32A85A] font-poppins font-semibold text-[13px] uppercase tracking-wider transition-all"
          >
            CUSTOMIZE TRIP
          </button>
        </div>

        {/* Row 2: CHECK AVAILABILITY */}
        <button
          type="button"
          onClick={() => handleAction("availability")}
          className="w-full h-9 sm:h-10 px-3 rounded-lg bg-[#00456C] hover:bg-[#003452] text-white font-poppins font-semibold text-[13px] uppercase tracking-wider transition-colors shadow-xs"
        >
          CHECK AVAILABILITY
        </button>

        {/* Row 3: SEND INQUIRY */}
        <button
          type="button"
          onClick={() => handleAction("inquiry")}
          className="w-full h-9 sm:h-10 px-3 rounded-lg bg-[#00456C] hover:bg-[#003452] text-white font-poppins font-semibold text-[13px] uppercase tracking-wider transition-colors shadow-xs"
        >
          SEND INQUIRY
        </button>
      </div>

      {/* Trust guarantees footer */}
      <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-[12.5px] text-gray-500 font-medium">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#32A85A] shrink-0" />
          <span>100% Guaranteed Departure</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0" />
          <span>Best Price Guarantee</span>
        </div>
      </div>

      {/* Booking / Inquiry Modal */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-clash font-bold text-xl text-[#00456C] capitalize">
                {modalType === "book" ? "Book Trip Now" : modalType === "availability" ? "Check Dates & Availability" : "Send Trip Inquiry"}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xl"
              >
                ✕
              </button>
            </div>

            <div className="bg-blue-50/60 p-3 rounded-lg text-[13px] space-y-1 text-[#00456C]">
              <p className="font-semibold">{trip.title}</p>
              <p>Travelers: {travelers} · Date: {departureDate || "Flexible"} · Est. Total: US${totalPrice.toLocaleString()}</p>
            </div>

            <form onSubmit={handleSubmitModal} className="space-y-3">
              <div>
                <label className="text-[13px] font-semibold text-gray-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#00456C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-gray-700 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#00456C]"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-gray-700 block mb-1">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 234 567 890"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#00456C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[13px] font-semibold text-gray-700 block mb-1">Special Requirements / Notes</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your preferences, dietary requirements, or questions..."
                  className="w-full p-3 rounded-lg border border-gray-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#00456C]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-semibold text-[13px] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#F05A22] hover:bg-[#d84a16] text-white font-bold text-[13px] uppercase tracking-wider shadow-md"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
