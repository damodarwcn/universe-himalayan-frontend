"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { SiteSettings, TripDetail, TripItem } from "@/lib/server-api";
import { COUNTRIES, DIAL_CODE_OPTIONS, flagFromIso2 } from "@/lib/countries";
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";

const inputClasses =
  "w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-[#172B3A] focus:outline-hidden focus:ring-2 focus:ring-[#00456C] placeholder:text-gray-400";
const labelClasses = "text-xs font-semibold text-[#173B50] block mb-1.5";

interface CustomizeTripFormProps {
  initialTrip: TripDetail | null;
  trips: TripItem[];
  settings: SiteSettings;
}

export function CustomizeTripForm({
  initialTrip,
  trips,
  settings,
}: CustomizeTripFormProps) {
  const [selectedTrip, setSelectedTrip] = useState<TripDetail | null>(initialTrip);
  const [tripOptions, setTripOptions] = useState<TripItem[]>(trips);
  const [loadingTrip, setLoadingTrip] = useState(false);

  useEffect(() => {
    // If SSR trips list is missing due to Vercel being blocked, fetch in browser
    if (!trips || trips.length === 0) {
      api
        .get<TripItem[]>("/trips/active")
        .then((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : (res.data as { data?: TripItem[] })?.data || [];
          if (list.length > 0) setTripOptions(list);
        })
        .catch((err) => console.error("Client trips fetch error:", err));
    }
  }, [trips]);
  const [approxDate, setApproxDate] = useState("");
  const [adults, setAdults] = useState(initialTrip ? 1 : 0);
  const [children, setChildren] = useState(0);
  const [fullName, setFullName] = useState("");
  const [countryCode, setCountryCode] = useState("+977");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectTrip = async (slug: string) => {
    if (!slug) {
      setSelectedTrip(null);
      return;
    }
    setLoadingTrip(true);
    try {
      const res = await api.get<TripDetail>(`/trips/${slug}`);
      setSelectedTrip(res.data);
    } catch {
      toast.error("Could not load the selected trip. Please try again.");
    } finally {
      setLoadingTrip(false);
    }
  };

  const changeAdults = (delta: number) =>
    setAdults((prev) => Math.min(Math.max(prev + delta, 0), 30));
  const changeChildren = (delta: number) =>
    setChildren((prev) => Math.min(Math.max(prev + delta, 0), 30));

  const totalTravelers = adults + children;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTrip) {
      toast.error("Please select a trip to customize.");
      return;
    }
    if (!approxDate) {
      toast.error("Please choose your approximate travel date.");
      return;
    }
    if (totalTravelers < 1) {
      toast.error("Please add at least one traveler (adult or child).");
      return;
    }
    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    if (!country.trim()) {
      toast.error("Please select your country.");
      return;
    }
    if (!termsAccepted) {
      toast.error("Please accept the Terms & Conditions to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/customize-trips", {
        full_name: fullName.trim(),
        country_code: countryCode,
        phone: phone.trim() ? `${countryCode} ${phone.trim()}` : undefined,
        email: email.trim(),
        country: country,
        trip_id: selectedTrip.id,
        trip_name: selectedTrip.title,
        approx_date: approxDate,
        adults,
        children,
        message: message.trim() || undefined,
        terms_accepted: true,
      });
      setSubmitted(true);
      toast.success(
        "Custom trip request submitted! Our trip designer will contact you shortly."
      );
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string[]> };
      const errorMessage = apiErr?.errors
        ? Object.values(apiErr.errors).flat().join(", ")
        : apiErr?.message || "Failed to submit your request. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
        <div className="max-w-2xl mx-auto bg-white border border-[#E1EFF9] rounded p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <PackageCheck className="w-7 h-7 text-[#32A85A]" />
          </div>
          <h3 className="font-clash font-bold text-2xl text-[#172B3A]">
            Custom Trip Request Received!
          </h3>
          <p className="text-sm text-[#5D7180] max-w-md leading-relaxed">
            Thank you for choosing {settings?.site_name || "Universe Himalayan Treks"}. Our trip
            designer will tailor {selectedTrip?.title || "your adventure"} around your dates and
            get back to you within 24 hours.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setSelectedTrip(null);
              setApproxDate("");
              setAdults(0);
              setChildren(0);
              setFullName("");
              setPhone("");
              setEmail("");
              setCountry("");
              setMessage("");
              setTermsAccepted(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-6 py-2.5 rounded-full bg-[#073B63] hover:bg-[#062c49] text-white font-bold text-sm transition-all"
          >
            Start Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start"
      >
        {/* ── Left: form ── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Trip choice */}
          <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-4">
            <h2 className="font-clash font-bold text-lg text-[#172B3A] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#32A85A]" />
              Your Trip
            </h2>
            <div className="space-y-2">
              <label className={labelClasses}>Select Trip *</label>
              <select
                value={selectedTrip?.slug || ""}
                onChange={(e) => selectTrip(e.target.value)}
                className={inputClasses}
                disabled={loadingTrip}
              >
                <option value="">Choose the trip you'd like to customize...</option>
                {tripOptions.map((t) => (
                  <option key={t.id} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            {selectedTrip && (
              <div className="flex items-center gap-3 p-3 rounded border border-[#CDEBDC] bg-[#F4FBF7]">
                <CheckCircle2 className="w-5 h-5 text-[#32A85A] shrink-0" />
                <div className="text-sm text-[#33536C] min-w-0">
                  <p className="font-bold text-[#173B50]">{selectedTrip.title}</p>
                  {selectedTrip.short_description && (
                    <p className="text-xs mt-0.5">
                      {selectedTrip.short_description.slice(0, 140)}
                      {selectedTrip.short_description.length > 140 ? "…" : ""}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Date + travelers */}
          <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-5">
            <h2 className="font-clash font-bold text-lg text-[#172B3A] flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#32A85A]" />
              When &amp; Who
            </h2>

            <div className="space-y-2">
              <label className={labelClasses}>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" /> Approximate Travel Date *
                </span>
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={approxDate}
                onChange={(e) => setApproxDate(e.target.value)}
                className={inputClasses}
              />
            </div>

            <div className="h-px bg-gray-100" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <label className={`${labelClasses} mb-0`}>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#32A85A]" /> Adults *
                    </span>
                  </label>
                  <p className="text-[11px] text-[#5D7180] mt-1">Age 12+</p>
                </div>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => changeAdults(-1)}
                    disabled={adults <= 0}
                    aria-label="Decrease adults"
                    className="w-9 h-11 flex items-center justify-center hover:bg-gray-100 text-gray-600 border-r border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-11 text-center text-sm font-bold text-gray-800">
                    {adults}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeAdults(1)}
                    disabled={adults >= 30}
                    aria-label="Increase adults"
                    className="w-9 h-11 flex items-center justify-center hover:bg-gray-100 text-gray-600 border-l border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <label className={`${labelClasses} mb-0`}>
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="w-3.5 h-3.5 text-[#32A85A]" /> Children
                    </span>
                  </label>
                  <p className="text-[11px] text-[#5D7180] mt-1">Age 2–11</p>
                </div>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => changeChildren(-1)}
                    disabled={children <= 0}
                    aria-label="Decrease children"
                    className="w-9 h-11 flex items-center justify-center hover:bg-gray-100 text-gray-600 border-r border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-11 text-center text-sm font-bold text-gray-800">
                    {children}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeChildren(1)}
                    disabled={children >= 30}
                    aria-label="Increase children"
                    className="w-9 h-11 flex items-center justify-center hover:bg-gray-100 text-gray-600 border-l border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Personal information */}
          <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-4">
            <h2 className="font-clash font-bold text-lg text-[#172B3A] flex items-center gap-2">
              <UserRound className="w-5 h-5 text-[#32A85A]" />
              Personal Information
            </h2>

            <div className="space-y-2">
              <label className={labelClasses}>Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. John Doe"
                className={inputClasses}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClasses}>Country Code &amp; Phone Number *</label>
                <div className="grid grid-cols-[120px_1fr] gap-2">
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base leading-none">
                      {countryCode ? DIAL_CODE_OPTIONS.find((c) => c.code === countryCode)?.flag || "" : ""}
                    </span>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className={`${inputClasses} pl-9`}
                    >
                      {DIAL_CODE_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number"
                    className={inputClasses}
                  />
                </div>
              </div>
              <div>
                <label className={labelClasses}>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Email Address *
                  </span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={labelClasses}>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Select Country *
                </span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base leading-none">
                  {country ? flagFromIso2(COUNTRIES.find((c) => c.name === country)?.iso2 || "") : ""}
                </span>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`${inputClasses} ${country ? "pl-9" : ""}`}
                >
                  <option value="" disabled>
                    Select your country...
                  </option>
                  {COUNTRIES.map((c) => (
                    <option key={c.iso2} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* More information */}
          <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-2">
            <label className={labelClasses}>More Information / Special Requests</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Budget range, preferred hotels, extra days, dietary needs, room preferences or anything our trip designer should know..."
              className="w-full p-3.5 rounded-lg border border-gray-300 bg-white text-sm text-[#172B3A] focus:outline-hidden focus:ring-2 focus:ring-[#00456C] placeholder:text-gray-400"
            />
          </section>

          {/* Terms */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#073B63]"
            />
            <span className="text-sm text-[#5D7180] leading-relaxed">
              I have read and agree to the{" "}
              <a
                href="/terms-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0F5A8F] underline"
              >
                Terms &amp; Conditions
              </a>{" "}
              and{" "}
              <a
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0F5A8F] underline"
              >
                Privacy Policy
              </a>{" "}
              of {settings?.site_name || "Universe Himalayan Treks"}. *
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting || loadingTrip}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#32A85A] hover:bg-[#288849] disabled:opacity-60 text-white font-bold text-sm transition-all"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {isSubmitting ? "Submitting..." : "Submit Custom Trip Request"}
          </button>
        </div>

        {/* ── Right: why customize / summary ── */}
        <aside className="lg:col-span-2 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#E1EFF9] rounded p-6 space-y-4">
            <h3 className="font-clash font-bold text-lg text-[#172B3A]">
              Request Summary
            </h3>
            {!selectedTrip ? (
              <p className="text-sm text-[#5D7180]">
                Select a trip to see your request summary.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#5D7180] shrink-0">Trip</span>
                  <span className="font-semibold text-[#172B3A] text-right">
                    {selectedTrip.title}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5D7180]">Approx. date</span>
                  <span className="font-semibold text-[#172B3A]">
                    {approxDate
                      ? new Date(approxDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5D7180]">Travelers</span>
                  <span className="font-semibold text-[#172B3A]">
                    {adults > 0 ? `${adults} adult${adults > 1 ? "s" : ""}` : "0 adults"}
                    {children > 0 ? `, ${children} child${children > 1 ? "ren" : ""}` : ""}
                  </span>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="font-bold text-[#172B3A]">Total travelers</span>
              <span className="font-clash font-bold text-2xl text-[#0F5A8F]">
                {totalTravelers}
              </span>
            </div>
          </div>

          <div className="bg-[#073B63] rounded p-6 text-white space-y-4">
            <h3 className="font-clash font-bold text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFD166]" />
              Why customize?
            </h3>
            <ul className="space-y-3 text-sm text-white/85">
              <li className="flex gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0 mt-0.5" />
                Adjust duration, difficulty and pace to fit your group.
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0 mt-0.5" />
                Add hotels, private transport or extra experiences.
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0 mt-0.5" />
                Travel with children, seniors or special requirements.
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0 mt-0.5" />
                Our trip designer replies within 24 hours — no obligation.
              </li>
            </ul>
          </div>
        </aside>
      </form>
    </div>
  );
}
