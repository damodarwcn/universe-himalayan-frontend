"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import {
  CurrencyItem,
  SiteSettings,
  TripAddonItem,
  TripDetail,
  TripItem,
} from "@/lib/server-api";
import {
  CalendarDays,
  Minus,
  Plus,
  CheckCircle2,
  ShieldCheck,
  Mail,
  Phone,
  Globe2,
  Lock,
  PackageCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { COUNTRIES, DIAL_CODE_OPTIONS, flagFromIso2 } from "@/lib/countries";

const inputClasses =
  "w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-[#172B3A] focus:outline-hidden focus:ring-2 focus:ring-[#00456C] placeholder:text-gray-400";
const labelClasses = "text-xs font-semibold text-[#173B50] block mb-1.5";

interface TravelerDraft {
  title: string;
  first_name: string;
  last_name: string;
  email?: string;
  country_code?: string;
  phone?: string;
  country?: string;
}

const TITLES = ["Mr", "Mrs", "Ms", "Dr", "Other"];

function findCountry(name: string) {
  return COUNTRIES.find((c) => c.name === name);
}

function findDialOption(code: string) {
  return DIAL_CODE_OPTIONS.find((c) => c.code === code);
}

function blankTraveler(isLead: boolean): TravelerDraft {
  return {
    title: "Mr",
    first_name: "",
    last_name: "",
    ...(isLead
      ? { email: "", country_code: "+977", phone: "", country: "" }
      : { country: "" }),
  };
}

interface BookingFormProps {
  initialTrip: TripDetail | null;
  tripLocked: boolean;
  trips: TripItem[];
  currencies: CurrencyItem[];
  settings: SiteSettings;
  query: { date?: string; travelers?: string; addons?: string };
}

export function BookingForm({
  initialTrip,
  tripLocked,
  trips,
  currencies,
  settings,
  query,
}: BookingFormProps) {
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
  const [travelDate, setTravelDate] = useState(query.date || "");
  const [travelers, setTravelers] = useState(
    Math.min(Math.max(Number(query.travelers) || 1, 1), 20)
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [travelerForms, setTravelerForms] = useState<TravelerDraft[]>(() => {
    const count = Math.min(Math.max(Number(query.travelers) || 1, 1), 20);
    return Array.from({ length: count }, (_, i) => blankTraveler(i === 0));
  });
  const [extraDetails, setExtraDetails] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [currencyCode, setCurrencyCode] = useState(
    currencies.find((c) => c.is_default)?.code || currencies[0]?.code || "USD"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [addonsPrefilled, setAddonsPrefilled] = useState(false);

  // Pre-select addons that arrived from the trip page once the trip is loaded
  useEffect(() => {
    if (!selectedTrip || addonsPrefilled) return;
    if (query.addons) {
      const ids = query.addons
        .split(",")
        .map((v) => Number(v.trim()))
        .filter((v) => !Number.isNaN(v));
      const available = new Set((selectedTrip.addons || []).map((a) => a.id));
      setSelectedAddonIds(ids.filter((id) => available.has(id)));
    }
    setAddonsPrefilled(true);
  }, [selectedTrip, addonsPrefilled, query.addons]);

  const selectTrip = async (slug: string) => {
    if (!slug) {
      setSelectedTrip(null);
      return;
    }
    setLoadingTrip(true);
    try {
      const res = await api.get<TripDetail>(`/trips/${slug}`);
      setSelectedTrip(res.data);
      setTravelDate("");
      setSelectedAddonIds([]);
      setAddonsPrefilled(false);
    } catch {
      toast.error("Could not load the selected trip. Please try again.");
    } finally {
      setLoadingTrip(false);
    }
  };

  const updateTraveler = (index: number, patch: Partial<TravelerDraft>) => {
    setTravelerForms((prev) =>
      prev.map((t, i) => (i === index ? { ...t, ...patch } : t))
    );
  };

  const changeTravelers = (delta: number) => {
    setTravelers((prev) => {
      const next = Math.min(Math.max(prev + delta, 1), 20);
      setTravelerForms((current) => {
        if (next > current.length) {
          const added = Array.from({ length: next - current.length }, (_, i) =>
            blankTraveler(false)
          );
          return [...current, ...added];
        }
        return current.slice(0, next);
      });
      return next;
    });
  };

  const toggleAddon = (addon: TripAddonItem, checked: boolean) => {
    setSelectedAddonIds((prev) => {
      if (checked) {
        if (prev.includes(addon.id)) return prev;
        return [...prev, addon.id];
      }
      return prev.filter((id) => id !== addon.id);
    });
  };

  /* ── Pricing (based on active currency) ── */
  const currency = useMemo(
    () => currencies.find((c) => c.code === currencyCode) || currencies[0],
    [currencies, currencyCode]
  );
  const defaultCurrency = useMemo(
    () => currencies.find((c) => c.is_default) || currencies[0],
    [currencies]
  );
  const selectedAddons = useMemo(() => {
    if (!selectedTrip?.addons) return [];
    return selectedTrip.addons.filter((a) => selectedAddonIds.includes(a.id));
  }, [selectedTrip, selectedAddonIds]);

  const perPersonBase = useMemo(() => {
    const raw = selectedTrip?.default_price || 0;
    const discount = selectedTrip?.discount || 0;
    return Math.max(raw - (raw * discount) / 100, 0);
  }, [selectedTrip]);

  const toCurrency = (amountInDefault: number): number => {
    if (!currency || !defaultCurrency || currency.code === defaultCurrency.code) {
      return amountInDefault;
    }
    const baseRate = defaultCurrency.exchange_rate || 1;
    const targetRate = currency.exchange_rate || 1;
    return (amountInDefault / baseRate) * targetRate;
  };

  const symbol = currency?.symbol || "$";
  const formatMoney = (amountInDefault: number) =>
    `${symbol}${toCurrency(amountInDefault).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    })}`;

  const addonsPerPersonTotal = selectedAddons.reduce(
    (sum, a) => sum + (Number(a.price) || 0),
    0
  );
  const subtotalDefault = perPersonBase * travelers + addonsPerPersonTotal * travelers;
  const totalDefault = subtotalDefault;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const lead = travelerForms[0];
    const missingTraveler = travelerForms.findIndex(
      (t) => !t.first_name.trim() || !t.last_name.trim()
    );
    if (!selectedTrip) {
      toast.error("Please select a trip to book.");
      return;
    }
    if (!travelDate) {
      toast.error("Please choose your travel date.");
      return;
    }
    if (missingTraveler >= 0) {
      toast.error(
        `Please fill in the first and last name for ${
          missingTraveler === 0 ? "the lead traveler" : `traveler ${missingTraveler + 1}`
        }.`
      );
      return;
    }
    if (!lead.email?.trim()) {
      toast.error("The lead traveler email address is required.");
      return;
    }
    if (!lead.country?.trim()) {
      toast.error("The lead traveler country is required.");
      return;
    }
    if (!termsAccepted) {
      toast.error("Please accept the Terms & Conditions to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/bookings", {
        full_name: `${lead.title} ${lead.first_name} ${lead.last_name}`.trim(),
        email: lead.email,
        phone:
          lead.country_code && lead.phone ? `${lead.country_code} ${lead.phone}` : undefined,
        country: lead.country || undefined,
        trip_id: selectedTrip.id,
        trip_name: selectedTrip.title,
        travel_date: travelDate || undefined,
        travelers,
        message: extraDetails || undefined,
        traveler_details: travelerForms.map((t, index) => ({
          ...t,
          is_lead: index === 0,
        })),
        addon_details: selectedAddons.map((a) => ({
          id: a.id,
          name: a.name,
          price: Number(a.price) || 0,
        })),
        terms_accepted: true,
      });
      setSubmitted(true);
      toast.success("Booking request submitted! Our team will contact you shortly.");
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string[]> };
      const message = apiErr?.errors
        ? Object.values(apiErr.errors).flat().join(", ")
        : apiErr?.message || "Failed to submit your booking. Please try again.";
      toast.error(message);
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
            Booking Request Received!
          </h3>
          <p className="text-sm text-[#5D7180] max-w-md leading-relaxed">
            Thank you for choosing {settings?.site_name || "Universe Himalayan Treks"}. A
            dedicated trip expert will confirm availability for {selectedTrip?.title} and get
            back to you within 24 hours.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-6 py-2.5 rounded-full bg-[#073B63] hover:bg-[#062c49] text-white font-bold text-sm transition-all"
          >
            Book Another Trip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* ── Left: booking form ── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Trip Details: trip (locked when arriving from a trip page) + date + travelers in one box */}
          <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-clash font-bold text-lg text-[#172B3A] flex items-center gap-2">
                <UserRound className="w-5 h-5 text-[#32A85A]" />
                Trip Details
              </h2>
              {tripLocked && selectedTrip && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#E8F6EE] text-[10px] font-bold uppercase tracking-wide text-[#1F7A43]">
                  <Lock className="w-3 h-3" />
                  Selected from Trip Page
                </span>
              )}
            </div>

            {/* Trip (locked / read-only when arriving from a trip page) */}
            <div className="space-y-2">
              <label className={labelClasses}>
                {tripLocked ? "Selected Trip *" : "Select Trip *"}
              </label>
              {tripLocked && selectedTrip ? (
                <div className="flex items-center gap-3 p-3 rounded border border-[#CDEBDC] bg-[#F4FBF7]">
                  <CheckCircle2 className="w-5 h-5 text-[#32A85A] shrink-0" />
                  <div className="text-sm text-[#33536C] min-w-0">
                    <p className="font-bold text-[#173B50]">{selectedTrip.title}</p>
                    <p className="text-xs mt-0.5">
                      {selectedTrip.short_description?.slice(0, 140) || "Himalayan adventure"}
                      {selectedTrip.short_description && selectedTrip.short_description.length > 140 ? "…" : ""}
                    </p>
                  </div>
                </div>
              ) : (
                <select
                  value={selectedTrip?.slug || ""}
                  onChange={(e) => selectTrip(e.target.value)}
                  className={inputClasses}
                  disabled={loadingTrip}
                >
                  <option value="">Choose a trip...</option>
                  {tripOptions.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="h-px bg-gray-100" />

            {/* Travel date */}
            <div className="space-y-2">
              <label className={labelClasses}>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" /> Travel Date *
                </span>
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className={inputClasses}
              />
              {selectedTrip?.departures && selectedTrip.departures.length > 0 && (
                <div className="pt-1.5 space-y-2">
                  <p className="text-xs text-[#5D7180]">Or pick a guaranteed departure:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTrip.departures.map((dep) => {
                      const label = `${new Date(dep.start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}${dep.end_date ? ` – ${new Date(dep.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : ""}`;
                      return (
                        <button
                          key={dep.id}
                          type="button"
                          onClick={() => setTravelDate(dep.start_date.slice(0, 10))}
                          className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                            travelDate === dep.start_date.slice(0, 10)
                              ? "bg-[#073B63] border-[#073B63] text-white"
                              : "bg-white border-gray-200 text-[#5D7180] hover:border-[#9FEAFF]"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="h-px bg-gray-100" />

            {/* Travelers count */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="space-y-2">
                <label className={`${labelClasses} mb-0`}>
                  <span className="inline-flex items-center gap-1.5">
                    <UsersIcon /> Number of Travelers *
                  </span>
                </label>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => changeTravelers(-1)}
                    disabled={travelers <= 1}
                    aria-label="Decrease travelers"
                    className="w-10 h-11 flex items-center justify-center hover:bg-gray-100 text-gray-600 border-r border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-gray-800">
                    {travelers}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeTravelers(1)}
                    disabled={travelers >= 20}
                    aria-label="Increase travelers"
                    className="w-10 h-11 flex items-center justify-center hover:bg-gray-100 text-gray-600 border-l border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#5D7180] max-w-[200px]">
                Add-ons &amp; prices are calculated per traveler.
              </p>
            </div>
          </section>

          {/* Addons */}
          {selectedTrip?.addons && selectedTrip.addons.length > 0 && (
            <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-4">
              <h2 className="font-clash font-bold text-lg text-[#172B3A]">
                Add-ons{selectedAddons.length > 0 ? ` (${selectedAddons.length} selected)` : ""}
              </h2>
              <div className="space-y-2.5">
                {selectedTrip.addons.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-start gap-3 p-3.5 rounded border cursor-pointer transition-all ${
                        checked
                          ? "border-[#9FEAFF] bg-[#F0FAFF]"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => toggleAddon(addon, e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#073B63]"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-semibold text-[#173B50]">
                          {addon.name}
                        </span>
                        {addon.description && (
                          <span className="block text-xs text-[#5D7180] mt-0.5 leading-relaxed">
                            {addon.description}
                          </span>
                        )}
                      </span>
                      <span className="text-sm font-bold text-[#0F5A8F] shrink-0 pt-0.5">
                        {Number(addon.price) > 0
                          ? `${formatMoney(Number(addon.price))} / person`
                          : "On Request"}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          )}

          {/* Traveler details */}
          <section className="space-y-5">
            <h2 className="font-clash font-bold text-lg text-[#172B3A]">
              Traveler Details
            </h2>
            {travelerForms.map((t, index) => {
              const isLead = index === 0;
              return (
                <div
                  key={index}
                  className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <h3 className="font-poppins font-bold text-sm text-[#173B50] uppercase tracking-wide">
                      {isLead ? "Lead Traveler" : `Traveler ${index + 1}`}
                    </h3>
                    {isLead && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E8F6EE] text-[10px] font-bold uppercase tracking-wide text-[#1F7A43]">
                        <UserRound className="w-3 h-3" /> Contact Person
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelClasses}>Title *</label>
                      <select
                        value={t.title}
                        onChange={(e) => updateTraveler(index, { title: e.target.value })}
                        className={inputClasses}
                      >
                        {TITLES.map((title) => (
                          <option key={title} value={title}>
                            {title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClasses}>First Name *</label>
                      <input
                        type="text"
                        value={t.first_name}
                        onChange={(e) => updateTraveler(index, { first_name: e.target.value })}
                        placeholder="First name"
                        className={inputClasses}
                      />
                    </div>
                    <div>
                      <label className={labelClasses}>Last Name *</label>
                      <input
                        type="text"
                        value={t.last_name}
                        onChange={(e) => updateTraveler(index, { last_name: e.target.value })}
                        placeholder="Last name"
                        className={inputClasses}
                      />
                    </div>
                  </div>

                  <div className="max-w-sm">
                    <label className={labelClasses}>Country *</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base leading-none">
                        {t.country ? flagFromIso2(findCountry(t.country)?.iso2 || "") : ""}
                      </span>
                      <select
                        value={t.country}
                        onChange={(e) => updateTraveler(index, { country: e.target.value })}
                        className={`${inputClasses} ${t.country ? "pl-9" : ""}`}
                      >
                        <option value="" disabled>
                          Select a country...
                        </option>
                        {COUNTRIES.map((c) => (
                          <option key={c.iso2} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isLead && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={labelClasses}>
                            <span className="inline-flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5" /> Email Address *
                            </span>
                          </label>
                          <input
                            type="email"
                            value={t.email}
                            onChange={(e) => updateTraveler(0, { email: e.target.value })}
                            placeholder="john@example.com"
                            className={inputClasses}
                          />
                        </div>
                        <div>
                          <label className={labelClasses}>
                            <span className="inline-flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5" /> Phone Number *
                            </span>
                          </label>
                          <div className="grid grid-cols-[220px_1fr] gap-2">
                            <div className="relative">
                              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base leading-none">
                                {t.country_code ? findDialOption(t.country_code)?.flag || "" : ""}
                              </span>
                              <select
                                value={t.country_code}
                                onChange={(e) =>
                                  updateTraveler(0, { country_code: e.target.value })
                                }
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
                              value={t.phone}
                              onChange={(e) => updateTraveler(0, { phone: e.target.value })}
                              placeholder="Phone number"
                              className={inputClasses}
                            />
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#5D7180] flex items-start gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        The lead traveler&rsquo;s details are used for all booking
                        communication.
                      </p>
                    </>
                  )}
                </div>
              );
            })}
          </section>

          {/* Extra details */}
          <section className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-2">
            <label className={labelClasses}>Extra Details / Special Requirements</label>
            <textarea
              rows={4}
              value={extraDetails}
              onChange={(e) => setExtraDetails(e.target.value)}
              placeholder="Dietary needs, medical conditions, airport pickup, room preferences or anything we should know..."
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
            <PackageCheck className="w-4 h-4" />
            {isSubmitting ? "Submitting..." : "Submit Booking Request"}
          </button>
        </div>

        {/* ── Right: price summary ── */}
        <aside className="lg:col-span-2 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#E1EFF9] rounded p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-clash font-bold text-lg text-[#172B3A]">Price Details</h3>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#5D7180] font-semibold">Currency</span>
                <select
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className="h-8 px-2 rounded border border-gray-300 bg-white text-xs font-semibold text-[#172B3A] focus:outline-hidden focus:ring-1 focus:ring-[#00456C]"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!selectedTrip ? (
              <p className="text-sm text-[#5D7180] text-center py-6">
                Select a trip to see the price details.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#5D7180]">Trip price / person</span>
                  <span className="font-semibold text-[#172B3A]">
                    {formatMoney(perPersonBase)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5D7180]">
                    Travelers ({travelers} × {formatMoney(perPersonBase)})
                  </span>
                  <span className="font-semibold text-[#172B3A]">
                    {formatMoney(perPersonBase * travelers)}
                  </span>
                </div>

                {selectedAddons.map((addon) => (
                  <div key={addon.id} className="flex items-center justify-between gap-2">
                    <span className="text-[#5D7180] truncate">
                      {addon.name} ({travelers} × {formatMoney(Number(addon.price) || 0)})
                    </span>
                    <span className="font-semibold text-[#172B3A] shrink-0">
                      {formatMoney((Number(addon.price) || 0) * travelers)}
                    </span>
                  </div>
                ))}

                <div className="pt-3 mt-2 border-t border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-[#172B3A]">Estimated Total</span>
                  <span className="font-clash font-bold text-2xl text-[#0F5A8F]">
                    {formatMoney(totalDefault)}
                  </span>
                </div>

                <p className="text-[11px] text-[#5D7180] leading-relaxed">
                  Rates shown in {currency?.code} are estimates and are confirmed by our team
                  after review. Group discounts may apply for 3+ travelers.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-[11px] text-gray-500 font-medium">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#32A85A] shrink-0" />
                <span>No payment needed now</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#32A85A] shrink-0" />
                <span>Free cancellation 30 days</span>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

/* Small local icon alias to avoid an extra import name clash */
function UsersIcon({ size = 16 }: { size?: number }) {
  return <UserRound style={{ width: size, height: size }} className="text-[#32A85A] shrink-0" />;
}
