"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { api, type ApiResponse } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ImageUpload } from "@/components/admin/image-upload";
import { TextEditor } from "@/components/admin/text-editor";
import {
  Save, ArrowLeft, Plus, Trash2, Info, MapPin, FileText,
  Map, Calendar, Image, Video, Users, Package, Star,
  Link, Settings, Sparkles, HelpCircle, MessageSquareQuote,
  Search, CheckSquare, Square, X, Check, Filter
} from "lucide-react";
import { toast } from "sonner";

interface SelectItem { id: number; name: string; }
interface TripItem { id: number; title: string; }
interface FaqCategoryItem { id: number; name: string; slug?: string; }
interface FaqItem {
  id: number;
  question: string;
  answer?: string;
  faq_category_id?: number;
  faq_category?: { id: number; name: string };
  faqCategory?: { id: number; name: string };
}
interface TripData {
  id?: number;
  title: string;
  trip_code: string;
  destination_id: string;
  default_price: string;
  discount: string;
  short_description: string;
  is_popular: boolean;
  is_bestselling: boolean;
  is_active: boolean;
  sort_order: number;
  trip_briefing: string;
  trip_overview: string;
  more_overview: string;
  itinerary_note: string;
  departure_note: string;
  map_url: string;
  yt_vdo_url: string;
  facts: {
    duration: string;
    group_size: string;
    trip_mode: string;
    difficulty: string;
    max_altitude: string;
    best_season: string;
    accommodation: string;
    meal: string;
    start_point: string;
    end_point: string;
  };
  highlights: string[];
  services_include: string[];
  services_exclude: string[];
  addons: Array<{ id?: number; name: string; description: string; price: string | number }>;
  itineraries: Array<{
    day: number;
    title: string;
    description: string;
    location: string;
    meal: string;
    duration: string;
    accommodation: string;
    max_altitude?: string | number;
    longitude?: string | number;
    latitude?: string | number;
  }>;
  essentials: Array<{ title: string; detail: string }>;
  departures: Array<{
    start_date: string;
    end_date: string;
    status: string;
    seats_available: string;
    price_override: string;
  }>;
  group_size_prices: Array<{ group_size_id: string; price: string }>;
  equipment_ids: string[];
  team_member_ids: string[];
  similar_trip_ids: string[];
  faq_ids: string[];
  testimonial_ids: string[];
  featured_image: string | null;
  map_image: string | null;
  trip_images: string[];
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  seo_og_image: string | null;
}

const defaultTrip: TripData = {
  title: "", trip_code: "", destination_id: "", default_price: "", discount: "",
  short_description: "", is_popular: false, is_bestselling: false,
  is_active: true, sort_order: 0, trip_briefing: "", trip_overview: "", more_overview: "",
  itinerary_note: "", departure_note: "", map_url: "", yt_vdo_url: "",
  facts: { duration: "", group_size: "", trip_mode: "", difficulty: "", max_altitude: "", best_season: "", accommodation: "", meal: "", start_point: "", end_point: "" },
  highlights: [""], services_include: [""], services_exclude: [""],
  addons: [],
  itineraries: [], essentials: [], departures: [],
  group_size_prices: [], equipment_ids: [], team_member_ids: [], similar_trip_ids: [],
  faq_ids: [], testimonial_ids: [],
  featured_image: null, map_image: null, trip_images: [],
  seo_title: "", seo_description: "", seo_keywords: "", seo_og_image: null,
};

export default function TripCreatePage({ params }: { params: Promise<{ id?: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();
  const isEditing = !!id;

  const [trip, setTrip] = useState<TripData>(defaultTrip);
  const [destinations, setDestinations] = useState<SelectItem[]>([]);
  const [equipments, setEquipments] = useState<SelectItem[]>([]);
  const [teamMembers, setTeamMembers] = useState<SelectItem[]>([]);
  const [groupSizes, setGroupSizes] = useState<SelectItem[]>([]);
  const [allTrips, setAllTrips] = useState<SelectItem[]>([]);
  const [allFaqs, setAllFaqs] = useState<FaqItem[]>([]);
  const [faqCategories, setFaqCategories] = useState<FaqCategoryItem[]>([]);
  const [allTestimonials, setAllTestimonials] = useState<SelectItem[]>([]);
  const [faqSearch, setFaqSearch] = useState("");
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>("all");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);

  useEffect(() => {
    const loadSelectData = async () => {
      const fetcher = async <T,>(label: string, fn: () => Promise<ApiResponse<T>>): Promise<T | null> => {
        try {
          const res = await fn();
          return res.data;
        } catch {
          toast.error(`Failed to load ${label}`);
          return null;
        }
      };

      const [destData, eqData, tmData, gsData, trData, faqData, faqCatData, testData] = await Promise.all([
        fetcher("destinations", () => api.get<SelectItem[]>("/admin/destinations", { per_page: 200 })),
        fetcher("equipments", () => api.get<SelectItem[]>("/admin/equipments", { per_page: 200 })),
        fetcher("team members", () => api.get<SelectItem[]>("/admin/team-members", { per_page: 200 })),
        fetcher("group sizes", () => api.get<SelectItem[]>("/admin/group-sizes", { per_page: 200 })),
        fetcher("trips", () => api.get<TripItem[]>("/admin/trips", { per_page: 200 }).then((res) => ({
          ...res,
          data: (res.data || []).map((t) => ({ id: t.id, name: t.title })),
        }))),
        fetcher("faqs", () => api.get<FaqItem[]>("/admin/faqs", { per_page: 500 })),
        fetcher("faq categories", () => api.get<FaqCategoryItem[]>("/admin/faq-categories", { per_page: 200 })),
        fetcher("testimonials", () => api.get<Array<{ id: number; name: string; rating?: number; message?: string }>>("/admin/testimonials", { per_page: 200 }).then((res) => ({
          ...res,
          data: (res.data || []).map((t) => ({
            id: t.id,
            name: `${t.name} (${t.rating || 5}★) - "${(t.message || "").slice(0, 45)}..."`,
          })),
        }))),
      ]);

      if (destData) setDestinations(destData);
      if (eqData) setEquipments(eqData);
      if (tmData) setTeamMembers(tmData);
      if (gsData) setGroupSizes(gsData);
      if (trData) setAllTrips(trData.filter((t) => t.id !== Number(id)));
      if (faqData) setAllFaqs(faqData);
      if (faqCatData) setFaqCategories(faqCatData);
      if (testData) setAllTestimonials(testData);
    };
    loadSelectData();
  }, [id]);

  const loadTrip = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const response = await api.get<Record<string, unknown>>(`/admin/trips/${id}`);
      const data = response.data as Record<string, unknown>;
      setTrip({
        ...defaultTrip,
        title: (data.title as string) || "",
        trip_code: (data.trip_code as string) || "",
        destination_id: String(data.destination_id || ""),
        default_price: String(data.default_price || ""),
        discount: String(data.discount || ""),
        short_description: (data.short_description as string) || "",
        is_popular: (data.is_popular as boolean) || false,
        is_bestselling: (data.is_bestselling as boolean) || false,
        is_active: data.is_active !== false,
        sort_order: (data.sort_order as number) || 0,
        trip_briefing: (data.trip_briefing as string) || "",
        trip_overview: (data.trip_overview as string) || "",
        more_overview: (data.more_overview as string) || "",
        itinerary_note: (data.itinerary_note as string) || "",
        departure_note: (data.departure_note as string) || "",
        map_url: (data.map_url as string) || "",
        yt_vdo_url: (data.yt_vdo_url as string) || "",
        facts: (data.facts as TripData["facts"]) || defaultTrip.facts,
        highlights: (data.highlights as string[])?.length ? data.highlights as string[] : [""],
        services_include: (data.services_include as string[])?.length ? data.services_include as string[] : [""],
        services_exclude: (data.services_exclude as string[])?.length ? data.services_exclude as string[] : [""],
        addons: (data.addons as TripData["addons"]) || [],
        itineraries: (data.itineraries as TripData["itineraries"]) || [],
        essentials: (data.essentials as TripData["essentials"]) || [],
        departures: (data.departures as TripData["departures"]) || [],
        group_size_prices: (data.group_size_prices as TripData["group_size_prices"]) || [],
        equipment_ids: (data.equipment_ids as number[])?.map(String) || [],
        team_member_ids: (data.team_member_ids as number[])?.map(String) || [],
        similar_trip_ids: (data.similar_trip_ids as number[])?.map(String) || [],
        faq_ids: (data.faq_ids as number[])?.map(String) || [],
        testimonial_ids: (data.testimonial_ids as number[])?.map(String) || [],
        featured_image: (data.featured_image as string) || null,
        map_image: (data.map_image as string) || null,
        trip_images: (data.trip_images as string[]) || (data.images as Array<{image?: string; image_path?: string} | string>)?.map(i => typeof i === "string" ? i : (i?.image || i?.image_path || "")).filter(Boolean) || [],
        seo_title: (data.seo_title as string) || "",
        seo_description: (data.seo_description as string) || "",
        seo_keywords: (data.seo_keywords as string) || "",
        seo_og_image: (data.seo_og_image as string) || null,
      });
    } catch {
      toast.error("Failed to load trip");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadTrip(); }, [loadTrip]);

  const handleSave = async () => {
    if (!trip.title.trim()) { toast.error("Title is required"); return; }
    if (!trip.trip_code.trim()) { toast.error("Trip code is required"); return; }
    if (!trip.destination_id) { toast.error("Destination is required"); return; }
    if (!trip.default_price) { toast.error("Price is required"); return; }

    setIsSaving(true);
    try {
      const payload = {
        ...trip,
        destination_id: Number(trip.destination_id),
        default_price: Number(trip.default_price),
        discount: Number(trip.discount) || 0,
        highlights: trip.highlights.filter(Boolean),
        services_include: trip.services_include.filter(Boolean),
        services_exclude: trip.services_exclude.filter(Boolean),
        addons: trip.addons.filter((a) => a.name?.trim()),
        equipment_ids: trip.equipment_ids.map(Number),
        team_member_ids: trip.team_member_ids.map(Number),
        similar_trip_ids: trip.similar_trip_ids.map(Number),
        faq_ids: trip.faq_ids.map(Number),
        testimonial_ids: trip.testimonial_ids.map(Number),
        group_size_prices: trip.group_size_prices,
        trip_images: trip.trip_images.filter(Boolean),
        images: trip.trip_images.filter(Boolean),
      };
      if (isEditing) {
        await api.put(`/admin/trips/${id}`, payload);
        toast.success("Trip updated");
      } else {
        const res = await api.post("/admin/trips", payload);
        toast.success("Trip created");
        router.push(`/admin/trips/${(res.data as { id: number }).id}/edit`);
        return;
      }
    } catch (err: unknown) {
      const e = err as { message?: string; errors?: Record<string, string[]> };
      if (e.errors) {
        toast.error(Object.values(e.errors).flat().join(", "));
      } else {
        toast.error(e.message || "Failed to save trip");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const addArrayItem = (field: "highlights" | "services_include" | "services_exclude") => {
    setTrip({ ...trip, [field]: [...trip[field], ""] });
  };

  const updateArrayItem = (field: "highlights" | "services_include" | "services_exclude", index: number, value: string) => {
    const updated = [...trip[field]];
    updated[index] = value;
    setTrip({ ...trip, [field]: updated });
  };

  const removeArrayItem = (field: "highlights" | "services_include" | "services_exclude", index: number) => {
    setTrip({ ...trip, [field]: trip[field].filter((_, i) => i !== index) });
  };

  const addAddon = () => {
    setTrip({
      ...trip,
      addons: [...trip.addons, { name: "", description: "", price: "" }],
    });
  };

  const updateAddon = (index: number, field: string, value: string | number) => {
    const updated = [...trip.addons];
    updated[index] = { ...updated[index], [field]: value };
    setTrip({ ...trip, addons: updated });
  };

  const removeAddon = (index: number) => {
    setTrip({ ...trip, addons: trip.addons.filter((_, i) => i !== index) });
  };

  const addItinerary = () => {
    const day = trip.itineraries.length + 1;
    setTrip({
      ...trip,
      itineraries: [...trip.itineraries, { day, title: "", description: "", location: "", meal: "", duration: "", accommodation: "", max_altitude: "", longitude: "", latitude: "" }],
    });
  };

  const updateItinerary = (index: number, field: string, value: string) => {
    const updated = [...trip.itineraries];
    updated[index] = { ...updated[index], [field]: value };
    setTrip({ ...trip, itineraries: updated });
  };

  const removeItinerary = (index: number) => {
    setTrip({ ...trip, itineraries: trip.itineraries.filter((_, i) => i !== index) });
  };

  const addEssential = () => {
    setTrip({ ...trip, essentials: [...trip.essentials, { title: "", detail: "" }] });
  };

  const updateEssential = (index: number, field: string, value: string) => {
    const updated = [...trip.essentials];
    updated[index] = { ...updated[index], [field]: value };
    setTrip({ ...trip, essentials: updated });
  };

  const removeEssential = (index: number) => {
    setTrip({ ...trip, essentials: trip.essentials.filter((_, i) => i !== index) });
  };

  const addDeparture = () => {
    setTrip({
      ...trip,
      departures: [...trip.departures, { start_date: "", end_date: "", status: "available", seats_available: "", price_override: "" }],
    });
  };

  const updateDeparture = (index: number, field: string, value: string) => {
    const updated = [...trip.departures];
    updated[index] = { ...updated[index], [field]: value };
    setTrip({ ...trip, departures: updated });
  };

  const removeDeparture = (index: number) => {
    setTrip({ ...trip, departures: trip.departures.filter((_, i) => i !== index) });
  };

  // FAQ Selection & Filtering Helpers
  const toggleFaq = (faqId: number) => {
    const strId = String(faqId);
    if (trip.faq_ids.includes(strId)) {
      setTrip({ ...trip, faq_ids: trip.faq_ids.filter((id) => id !== strId) });
    } else {
      setTrip({ ...trip, faq_ids: [...trip.faq_ids, strId] });
    }
  };

  const selectAllInCat = (catId: number | null) => {
    const targetFaqs = allFaqs.filter((f) => (catId === null ? !f.faq_category_id : f.faq_category_id === catId));
    const targetIds = targetFaqs.map((f) => String(f.id));
    const combined = Array.from(new Set([...trip.faq_ids, ...targetIds]));
    setTrip({ ...trip, faq_ids: combined });
  };

  const deselectAllInCat = (catId: number | null) => {
    const targetFaqs = allFaqs.filter((f) => (catId === null ? !f.faq_category_id : f.faq_category_id === catId));
    const targetIdsSet = new Set(targetFaqs.map((f) => String(f.id)));
    setTrip({ ...trip, faq_ids: trip.faq_ids.filter((id) => !targetIdsSet.has(id)) });
  };

  const filteredFaqs = allFaqs.filter((faq) => {
    const q = faqSearch.toLowerCase().trim();
    const catName = faq.faq_category?.name || faq.faqCategory?.name || "";
    const matchesSearch =
      !q ||
      faq.question.toLowerCase().includes(q) ||
      (faq.answer && faq.answer.toLowerCase().includes(q)) ||
      catName.toLowerCase().includes(q);

    const matchesCategory =
      selectedFaqCategory === "all" ||
      String(faq.faq_category_id) === selectedFaqCategory ||
      (selectedFaqCategory === "uncategorized" && !faq.faq_category_id);

    return matchesSearch && matchesCategory;
  });

  const selectAllFiltered = () => {
    const filteredIds = filteredFaqs.map((f) => String(f.id));
    const combined = Array.from(new Set([...trip.faq_ids, ...filteredIds]));
    setTrip({ ...trip, faq_ids: combined });
  };

  const categoriesToDisplay = (
    selectedFaqCategory === "all"
      ? faqCategories
      : faqCategories.filter((c) => String(c.id) === selectedFaqCategory)
  ).filter((c) => allFaqs.some((f) => f.faq_category_id === c.id));

  const uncategorizedFaqs = allFaqs.filter((f) => !f.faq_category_id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/admin/trips")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{isEditing ? "Edit Trip" : "Create Trip"}</h1>
            <p className="text-gray-500 mt-1">{isEditing ? "Update trip details" : "Fill in the trip details below"}</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4 mr-1" />
          {isSaving ? "Saving..." : isEditing ? "Update Trip" : "Create Trip"}
        </Button>
      </div>

      <Tabs defaultValue="info">
        <TabsList className="flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="info"><Info className="h-3.5 w-3.5 mr-1" /> Info</TabsTrigger>
          <TabsTrigger value="facts"><FileText className="h-3.5 w-3.5 mr-1" /> Facts</TabsTrigger>
          <TabsTrigger value="details"><Settings className="h-3.5 w-3.5 mr-1" /> Details</TabsTrigger>
          <TabsTrigger value="maps"><Map className="h-3.5 w-3.5 mr-1" /> Maps</TabsTrigger>
          <TabsTrigger value="itinerary"><MapPin className="h-3.5 w-3.5 mr-1" /> Itinerary</TabsTrigger>
          <TabsTrigger value="images"><Image className="h-3.5 w-3.5 mr-1" /> Images</TabsTrigger>
          <TabsTrigger value="videos"><Video className="h-3.5 w-3.5 mr-1" /> Videos</TabsTrigger>
          <TabsTrigger value="group-size"><Users className="h-3.5 w-3.5 mr-1" /> Group Size</TabsTrigger>
          <TabsTrigger value="addons"><Sparkles className="h-3.5 w-3.5 mr-1" /> Add-ons</TabsTrigger>
          <TabsTrigger value="faqs"><HelpCircle className="h-3.5 w-3.5 mr-1" /> FAQs</TabsTrigger>
          <TabsTrigger value="testimonials"><MessageSquareQuote className="h-3.5 w-3.5 mr-1" /> Testimonials</TabsTrigger>
          <TabsTrigger value="essentials"><Package className="h-3.5 w-3.5 mr-1" /> Essentials</TabsTrigger>
          <TabsTrigger value="departures"><Calendar className="h-3.5 w-3.5 mr-1" /> Departures</TabsTrigger>
          <TabsTrigger value="similar"><Link className="h-3.5 w-3.5 mr-1" /> Similar</TabsTrigger>
          <TabsTrigger value="teams"><Users className="h-3.5 w-3.5 mr-1" /> Teams</TabsTrigger>
          <TabsTrigger value="meta"><Star className="h-3.5 w-3.5 mr-1" /> Meta</TabsTrigger>
        </TabsList>

        {/* Trip Info */}
        <TabsContent value="info">
          <Card>
            <CardHeader><CardTitle>Trip Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={trip.title} onChange={(e) => setTrip({ ...trip, title: e.target.value })} placeholder="Trip title" />
                </div>
                <div className="space-y-2">
                  <Label>Trip Code *</Label>
                  <Input value={trip.trip_code} onChange={(e) => setTrip({ ...trip, trip_code: e.target.value })} placeholder="e.g. NEP-001" />
                </div>
                <div className="space-y-2">
                  <Label>Destination *</Label>
                  <Select value={trip.destination_id} onValueChange={(v) => setTrip({ ...trip, destination_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select destination" /></SelectTrigger>
                    <SelectContent>
                      {destinations.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Default Price *</Label>
                  <Input type="number" value={trip.default_price} onChange={(e) => setTrip({ ...trip, default_price: e.target.value })} placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label>Discount (%)</Label>
                  <Input type="number" min={0} max={100} value={trip.discount} onChange={(e) => setTrip({ ...trip, discount: e.target.value })} placeholder="0" />
                </div>

                <div className="space-y-2">
                  <Label>Sort Order</Label>
                  <Input type="number" value={trip.sort_order} onChange={(e) => setTrip({ ...trip, sort_order: parseInt(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Short Description</Label>
                <Textarea value={trip.short_description} onChange={(e) => setTrip({ ...trip, short_description: e.target.value })} placeholder="Brief trip description" rows={3} />
              </div>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center justify-between gap-3">
                  <Label>Active</Label>
                  <Switch checked={trip.is_active} onCheckedChange={(c) => setTrip({ ...trip, is_active: c })} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Label>Popular</Label>
                  <Switch checked={trip.is_popular} onCheckedChange={(c) => setTrip({ ...trip, is_popular: c })} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Label>Bestselling</Label>
                  <Switch checked={trip.is_bestselling} onCheckedChange={(c) => setTrip({ ...trip, is_bestselling: c })} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trip Facts */}
        <TabsContent value="facts">
          <Card>
            <CardHeader><CardTitle>Trip Facts</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(["duration", "group_size", "trip_mode", "difficulty", "max_altitude", "best_season", "accommodation", "meal", "start_point", "end_point"] as const).map((field) => (
                  <div key={field} className="space-y-2">
                    <Label className="capitalize">{field.replace(/_/g, " ")}</Label>
                    <Input value={trip.facts[field]} onChange={(e) => setTrip({ ...trip, facts: { ...trip.facts, [field]: e.target.value } })} placeholder={`Enter ${field.replace(/_/g, " ")}`} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Details */}
        <TabsContent value="details">
          <Card>
            <CardHeader><CardTitle>Content Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <TextEditor value={trip.trip_briefing} onChange={(v) => setTrip({ ...trip, trip_briefing: v })} label="Trip Briefing" placeholder="Write trip briefing..." minHeight="120px" />
              <TextEditor value={trip.trip_overview} onChange={(v) => setTrip({ ...trip, trip_overview: v })} label="Trip Overview" placeholder="Write trip overview..." minHeight="180px" />
              <TextEditor value={trip.more_overview} onChange={(v) => setTrip({ ...trip, more_overview: v })} label="More Overview" placeholder="Write additional overview..." minHeight="120px" />
              <TextEditor value={trip.itinerary_note} onChange={(v) => setTrip({ ...trip, itinerary_note: v })} label="Itinerary Note" placeholder="Notes about the itinerary..." minHeight="100px" />
              <TextEditor value={trip.departure_note} onChange={(v) => setTrip({ ...trip, departure_note: v })} label="Departure Note" placeholder="Notes about departures..." minHeight="100px" />
              <Separator />
              {/* Highlights */}
              <div className="space-y-2">
                <Label>Highlights</Label>
                {trip.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input value={item} onChange={(e) => updateArrayItem("highlights", idx, e.target.value)} placeholder="Highlight" />
                    <Button variant="ghost" size="icon" onClick={() => removeArrayItem("highlights", idx)} className="shrink-0 text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => addArrayItem("highlights")}><Plus className="h-3.5 w-3.5 mr-1" /> Add Highlight</Button>
              </div>
              {/* Services Include */}
              <div className="space-y-2">
                <Label>Services Included</Label>
                {trip.services_include.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input value={item} onChange={(e) => updateArrayItem("services_include", idx, e.target.value)} placeholder="Service included" />
                    <Button variant="ghost" size="icon" onClick={() => removeArrayItem("services_include", idx)} className="shrink-0 text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => addArrayItem("services_include")}><Plus className="h-3.5 w-3.5 mr-1" /> Add Service</Button>
              </div>
              {/* Services Exclude */}
              <div className="space-y-2">
                <Label>Services Excluded</Label>
                {trip.services_exclude.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input value={item} onChange={(e) => updateArrayItem("services_exclude", idx, e.target.value)} placeholder="Service excluded" />
                    <Button variant="ghost" size="icon" onClick={() => removeArrayItem("services_exclude", idx)} className="shrink-0 text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => addArrayItem("services_exclude")}><Plus className="h-3.5 w-3.5 mr-1" /> Add Service</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Maps */}
        <TabsContent value="maps">
          <Card>
            <CardHeader><CardTitle>Maps & Location</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Map URL</Label>
                <Input value={trip.map_url} onChange={(e) => setTrip({ ...trip, map_url: e.target.value })} placeholder="Google Maps embed URL" />
              </div>
              <ImageUpload value={trip.map_image} onChange={(url) => setTrip({ ...trip, map_image: url })} label="Map Image" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Itinerary */}
        <TabsContent value="itinerary">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Trip Itinerary</CardTitle>
              <Button size="sm" onClick={addItinerary}><Plus className="h-3.5 w-3.5 mr-1" /> Add Day</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {trip.itineraries.length === 0 && (
                <p className="text-gray-500 text-center py-8">No itinerary days added yet. Click "Add Day" to start.</p>
              )}
              {trip.itineraries.map((item, idx) => (
                <div key={idx} className="border border-gray-200 rounded-[2px] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge>Day {item.day}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => removeItinerary(idx)} className="text-red-500 h-8 w-8">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Title *</Label>
                      <Input value={item.title} onChange={(e) => updateItinerary(idx, "title", e.target.value)} placeholder="Day title" />
                    </div>
                    <div className="space-y-1">
                      <Label>Location</Label>
                      <Input value={item.location} onChange={(e) => updateItinerary(idx, "location", e.target.value)} placeholder="Location" />
                    </div>
                    <div className="space-y-1">
                      <Label>Meal</Label>
                      <Input value={item.meal} onChange={(e) => updateItinerary(idx, "meal", e.target.value)} placeholder="e.g. Breakfast, Lunch" />
                    </div>
                    <div className="space-y-1">
                      <Label>Duration</Label>
                      <Input value={item.duration} onChange={(e) => updateItinerary(idx, "duration", e.target.value)} placeholder="e.g. 6 hours" />
                    </div>
                    <div className="space-y-1">
                      <Label>Accommodation</Label>
                      <Input value={item.accommodation} onChange={(e) => updateItinerary(idx, "accommodation", e.target.value)} placeholder="Accommodation" />
                    </div>
                    <div className="space-y-1">
                      <Label>Max Altitude (m)</Label>
                      <Input type="number" value={item.max_altitude || ""} onChange={(e) => updateItinerary(idx, "max_altitude", e.target.value)} placeholder="e.g. 5364" />
                    </div>
                    <div className="space-y-1">
                      <Label>Longitude</Label>
                      <Input type="number" step="any" value={item.longitude || ""} onChange={(e) => updateItinerary(idx, "longitude", e.target.value)} placeholder="e.g. 86.8528" />
                    </div>
                    <div className="space-y-1">
                      <Label>Latitude</Label>
                      <Input type="number" step="any" value={item.latitude || ""} onChange={(e) => updateItinerary(idx, "latitude", e.target.value)} placeholder="e.g. 27.9881" />
                    </div>
                  </div>
                  <TextEditor value={item.description} onChange={(v) => updateItinerary(idx, "description", v)} label="Description" placeholder="Day description..." minHeight="80px" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Images */}
        <TabsContent value="images">
          <Card>
            <CardHeader><CardTitle>Images</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <ImageUpload value={trip.featured_image} onChange={(url) => setTrip({ ...trip, featured_image: url })} label="Featured Image" />
              <Separator />
              <div>
                <Label className="mb-3 block">Gallery Images</Label>
                {trip.trip_images.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 mb-3">
                    {trip.trip_images.map((img, idx) => (
                      <div key={idx} className="relative group aspect-video rounded-[2px] overflow-hidden border border-gray-200">
                        <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setTrip({ ...trip, trip_images: trip.trip_images.filter((_, i) => i !== idx) })}
                          className="absolute top-1 right-1 h-5 w-5 bg-red-600/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <span className="text-white text-xs">&times;</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <ImageUpload
                  value={null}
                  onChange={(url) => { if (url) setTrip({ ...trip, trip_images: [...trip.trip_images, url] }); }}
                  label="Add Gallery Image"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Videos */}
        <TabsContent value="videos">
          <Card>
            <CardHeader><CardTitle>Videos</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>YouTube Video URL</Label>
                <Input value={trip.yt_vdo_url} onChange={(e) => setTrip({ ...trip, yt_vdo_url: e.target.value })} placeholder="https://youtube.com/watch?v=..." />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Group Size */}
        <TabsContent value="group-size">
          <Card>
            <CardHeader><CardTitle>Group Size Prices</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {groupSizes.map((gs) => {
                const existing = trip.group_size_prices.find((g) => g.group_size_id === String(gs.id));
                return (
                  <div key={gs.id} className="flex items-center gap-3">
                    <span className="text-sm font-medium w-32">{gs.name}</span>
                    <Input
                      type="number"
                      placeholder="Price"
                      value={existing?.price || ""}
                      onChange={(e) => {
                        const updated = trip.group_size_prices.filter((g) => g.group_size_id !== String(gs.id));
                        if (e.target.value) updated.push({ group_size_id: String(gs.id), price: e.target.value });
                        setTrip({ ...trip, group_size_prices: updated });
                      }}
                      className="w-40"
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Add-ons */}
        <TabsContent value="addons">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Trip Add-ons &amp; Upgrades</CardTitle>
                  <p className="text-xs text-gray-500 mt-1">Add optional services, helicopter upgrades, gear rentals, and personal supplements.</p>
                </div>
                <Button size="sm" onClick={addAddon}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Add-on
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {trip.addons.length === 0 && (
                  <div className="text-center py-8 border border-dashed border-gray-200 rounded-lg">
                    <Sparkles className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 font-medium text-sm">No add-ons added yet.</p>
                    <p className="text-xs text-gray-400 mt-0.5">Click "Add Add-on" to create optional upgrades.</p>
                  </div>
                )}
                {trip.addons.map((item, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50/50">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">Add-on {idx + 1}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAddon(idx)}
                        className="text-red-500 h-8 w-8 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 space-y-2">
                        <Label>Add-on Title / Name *</Label>
                        <Input
                          value={item.name}
                          onChange={(e) => updateAddon(idx, "name", e.target.value)}
                          placeholder="e.g. Helicopter Return Flight"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Price (USD, optional)</Label>
                        <Input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={(e) => updateAddon(idx, "price", e.target.value)}
                          placeholder="e.g. 850"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description / Details</Label>
                      <Textarea
                        value={item.description}
                        onChange={(e) => updateAddon(idx, "description", e.target.value)}
                        placeholder="Provide details about what this add-on includes..."
                        rows={3}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* FAQs */}
          <TabsContent value="faqs">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-[#32A85A]" />
                      <span>Trip FAQs</span>
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Search and select Frequently Asked Questions by category to display on this trip page.
                    </p>
                  </div>
                  <Badge variant="outline" className="self-start sm:self-auto px-3 py-1.5 font-semibold text-sm border-[#32A85A]/40 text-[#32A85A] bg-[#F4FAF6]">
                    {trip.faq_ids.length} of {allFaqs.length} FAQs Selected
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {allFaqs.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-gray-200 rounded-lg">
                    <HelpCircle className="w-9 h-9 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 font-medium text-sm">No FAQs found in the database.</p>
                    <p className="text-xs text-gray-400 mt-0.5">Please add FAQs under the FAQ Manager first.</p>
                  </div>
                ) : (
                  <>
                    {/* Search & Category Filter Toolbar */}
                    <div className="flex flex-col md:flex-row gap-3 bg-gray-50/80 p-3 rounded-lg border border-gray-200">
                      {/* Search input */}
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          value={faqSearch}
                          onChange={(e) => setFaqSearch(e.target.value)}
                          placeholder="Search FAQs by question or answer keyword..."
                          className="pl-9 bg-white"
                        />
                        {faqSearch && (
                          <button
                            type="button"
                            onClick={() => setFaqSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Category Filter */}
                      <div className="w-full md:w-64 shrink-0">
                        <Select value={selectedFaqCategory} onValueChange={setSelectedFaqCategory}>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="All Categories" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">
                              All Categories ({allFaqs.length})
                            </SelectItem>
                            {faqCategories.map((cat) => {
                              const count = allFaqs.filter((f) => f.faq_category_id === cat.id).length;
                              const selectedCount = allFaqs.filter((f) => f.faq_category_id === cat.id && trip.faq_ids.includes(String(f.id))).length;
                              return (
                                <SelectItem key={cat.id} value={String(cat.id)}>
                                  {cat.name} ({selectedCount}/{count})
                                </SelectItem>
                              );
                            })}
                            {allFaqs.some((f) => !f.faq_category_id) && (
                              <SelectItem value="uncategorized">
                                Uncategorized ({allFaqs.filter((f) => !f.faq_category_id).length})
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Global Quick Action Buttons */}
                      <div className="flex items-center gap-2 shrink-0">
                        {filteredFaqs.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={selectAllFiltered}
                            className="bg-white text-xs text-[#32A85A] hover:bg-emerald-50 hover:text-[#288849] border-emerald-200"
                          >
                            <Check className="w-3.5 h-3.5 mr-1" />
                            Select Filtered ({filteredFaqs.length})
                          </Button>
                        )}
                        {trip.faq_ids.length > 0 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setTrip({ ...trip, faq_ids: [] })}
                            className="text-xs text-red-500 hover:bg-red-50 hover:text-red-700"
                          >
                            Clear All
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Filtered FAQs Empty State */}
                    {filteredFaqs.length === 0 && (
                      <div className="text-center py-8 border border-dashed border-gray-200 rounded-lg">
                        <Search className="w-7 h-7 text-gray-400 mx-auto mb-1.5" />
                        <p className="text-gray-600 font-medium text-sm">No FAQs match your search or filter.</p>
                        <p className="text-xs text-gray-400 mt-0.5">Try clearing your search query or selecting a different category.</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => { setFaqSearch(""); setSelectedFaqCategory("all"); }}
                          className="mt-3 text-xs"
                        >
                          Reset Filters
                        </Button>
                      </div>
                    )}

                    {/* Category-wise Accordions / Grouped Sections */}
                    <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                      {/* Render categorized FAQs */}
                      {categoriesToDisplay.map((cat) => {
                        const catFilteredFaqs = filteredFaqs.filter((f) => f.faq_category_id === cat.id);
                        const catAllFaqs = allFaqs.filter((f) => f.faq_category_id === cat.id);
                        if (catFilteredFaqs.length === 0 && faqSearch) return null;
                        if (catAllFaqs.length === 0) return null;

                        const selectedInCat = catAllFaqs.filter((f) => trip.faq_ids.includes(String(f.id)));
                        const isAllCatSelected = catAllFaqs.length > 0 && selectedInCat.length === catAllFaqs.length;

                        return (
                          <div key={cat.id} className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-xs">
                            {/* Category Header with Select All button */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-sm text-gray-800">{cat.name}</h4>
                                <Badge variant="secondary" className="text-[11px] font-medium bg-white text-gray-600 border border-gray-200">
                                  {selectedInCat.length} of {catAllFaqs.length} Selected
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => isAllCatSelected ? deselectAllInCat(cat.id) : selectAllInCat(cat.id)}
                                  className={`h-7 px-2.5 text-xs font-semibold ${
                                    isAllCatSelected
                                      ? "text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 bg-white"
                                      : "text-[#32A85A] hover:text-[#288849] hover:bg-emerald-50 border-emerald-200 bg-white"
                                  }`}
                                >
                                  {isAllCatSelected ? (
                                    <>
                                      <X className="w-3.5 h-3.5 mr-1" />
                                      Deselect All in {cat.name}
                                    </>
                                  ) : (
                                    <>
                                      <Check className="w-3.5 h-3.5 mr-1" />
                                      Select All in {cat.name} ({catAllFaqs.length})
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>

                            {/* FAQs in this category */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-3">
                              {catFilteredFaqs.map((faq) => {
                                const isChecked = trip.faq_ids.includes(String(faq.id));
                                return (
                                  <div
                                    key={faq.id}
                                    onClick={() => toggleFaq(faq.id)}
                                    className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                                      isChecked
                                        ? "border-[#32A85A] bg-[#F4FAF6] shadow-xs"
                                        : "border-gray-200 bg-white hover:bg-gray-50/80 hover:border-gray-300"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => toggleFaq(faq.id)}
                                      className="mt-0.5 rounded text-[#32A85A] focus:ring-[#32A85A] cursor-pointer"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <span className="text-xs sm:text-sm font-semibold text-gray-900 leading-snug block">
                                        {faq.question}
                                      </span>
                                      {faq.answer && (
                                        <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-normal">
                                          {faq.answer.replace(/<[^>]+>/g, "")}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      {/* Render uncategorized FAQs if any */}
                      {(selectedFaqCategory === "all" || selectedFaqCategory === "uncategorized") && uncategorizedFaqs.length > 0 && (
                        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-xs">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-sm text-gray-800">Uncategorized FAQs</h4>
                              <Badge variant="secondary" className="text-[11px] font-medium bg-white text-gray-600 border border-gray-200">
                                {uncategorizedFaqs.filter((f) => trip.faq_ids.includes(String(f.id))).length} of {uncategorizedFaqs.length} Selected
                              </Badge>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const isAllUncatSelected = uncategorizedFaqs.every((f) => trip.faq_ids.includes(String(f.id)));
                                if (isAllUncatSelected) {
                                  deselectAllInCat(null);
                                } else {
                                  selectAllInCat(null);
                                }
                              }}
                              className="h-7 px-2.5 text-xs font-semibold bg-white text-[#32A85A] border-emerald-200 hover:bg-emerald-50"
                            >
                              <Check className="w-3.5 h-3.5 mr-1" />
                              Select All Uncategorized ({uncategorizedFaqs.length})
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-3">
                            {filteredFaqs.filter((f) => !f.faq_category_id).map((faq) => {
                              const isChecked = trip.faq_ids.includes(String(faq.id));
                              return (
                                <div
                                  key={faq.id}
                                  onClick={() => toggleFaq(faq.id)}
                                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                                    isChecked
                                      ? "border-[#32A85A] bg-[#F4FAF6] shadow-xs"
                                      : "border-gray-200 bg-white hover:bg-gray-50/80 hover:border-gray-300"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => toggleFaq(faq.id)}
                                    className="mt-0.5 rounded text-[#32A85A] focus:ring-[#32A85A] cursor-pointer"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <span className="text-xs sm:text-sm font-semibold text-gray-900 leading-snug block">
                                      {faq.question}
                                    </span>
                                    {faq.answer && (
                                      <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-normal">
                                        {faq.answer.replace(/<[^>]+>/g, "")}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Testimonials */}
          <TabsContent value="testimonials">
            <Card>
              <CardHeader><CardTitle>Traveler Reviews &amp; Testimonials</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-500">Select the customer testimonials &amp; traveler reviews to showcase on this trip page.</p>
                {allTestimonials.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-gray-200 rounded-lg">
                    <MessageSquareQuote className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 font-medium text-sm">No testimonials found in the database.</p>
                    <p className="text-xs text-gray-400 mt-0.5">Please add testimonials under the Testimonials manager first.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto border border-gray-200 rounded-lg p-3">
                    {allTestimonials.map((t) => {
                      const isChecked = trip.testimonial_ids.includes(String(t.id));
                      return (
                        <label
                          key={t.id}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                            isChecked ? "border-[#32A85A] bg-[#F4FAF6]" : "border-gray-200 bg-white hover:bg-gray-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setTrip({ ...trip, testimonial_ids: [...trip.testimonial_ids, String(t.id)] });
                              } else {
                                setTrip({ ...trip, testimonial_ids: trip.testimonial_ids.filter((id) => id !== String(t.id)) });
                              }
                            }}
                            className="mt-0.5 rounded text-[#32A85A]"
                          />
                          <span className="text-xs sm:text-sm font-medium text-gray-800 leading-snug">{t.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

        {/* Essentials */}
        <TabsContent value="essentials">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Trip Essentials</CardTitle>
              <Button size="sm" onClick={addEssential}><Plus className="h-3.5 w-3.5 mr-1" /> Add Essential</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {trip.essentials.length === 0 && (
                <p className="text-gray-500 text-center py-8">No essentials added yet.</p>
              )}
              {trip.essentials.map((item, idx) => (
                <div key={idx} className="border border-gray-200 rounded-[2px] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">Essential {idx + 1}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => removeEssential(idx)} className="text-red-500 h-8 w-8">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label>Title *</Label>
                    <Input value={item.title} onChange={(e) => updateEssential(idx, "title", e.target.value)} placeholder="Essential title" />
                  </div>
                  <div className="space-y-2">
                    <Label>Detail</Label>
                    <Textarea value={item.detail} onChange={(e) => updateEssential(idx, "detail", e.target.value)} placeholder="Detail" rows={3} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departures */}
        <TabsContent value="departures">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Departure Dates</CardTitle>
              <Button size="sm" onClick={addDeparture}><Plus className="h-3.5 w-3.5 mr-1" /> Add Departure</Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {trip.departures.length === 0 && (
                <p className="text-gray-500 text-center py-8">No departures added yet.</p>
              )}
              {trip.departures.map((item, idx) => (
                <div key={idx} className="border border-gray-200 rounded-[2px] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">Departure {idx + 1}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => removeDeparture(idx)} className="text-red-500 h-8 w-8">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label>Start Date *</Label>
                      <Input type="date" value={item.start_date} onChange={(e) => updateDeparture(idx, "start_date", e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label>End Date *</Label>
                      <Input type="date" value={item.end_date} onChange={(e) => updateDeparture(idx, "end_date", e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label>Status *</Label>
                      <Select value={item.status} onValueChange={(v) => updateDeparture(idx, "status", v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="guaranteed">Guaranteed</SelectItem>
                          <SelectItem value="limited_seats">Limited Seats</SelectItem>
                          <SelectItem value="postponed">Postponed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label>Seats Available</Label>
                      <Input type="number" value={item.seats_available} onChange={(e) => updateDeparture(idx, "seats_available", e.target.value)} placeholder="0" />
                    </div>
                    <div className="space-y-1">
                      <Label>Price Override</Label>
                      <Input type="number" value={item.price_override} onChange={(e) => updateDeparture(idx, "price_override", e.target.value)} placeholder="Leave empty for default" />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Similar Trips */}
        <TabsContent value="similar">
          <Card>
            <CardHeader><CardTitle>Similar Trips</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-500">Select trips that are similar to this one.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto border border-gray-200 rounded-[2px] p-3">
                {allTrips.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={trip.similar_trip_ids.includes(String(t.id))}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setTrip({ ...trip, similar_trip_ids: [...trip.similar_trip_ids, String(t.id)] });
                        } else {
                          setTrip({ ...trip, similar_trip_ids: trip.similar_trip_ids.filter((id) => id !== String(t.id)) });
                        }
                      }}
                      className="rounded-[2px]"
                    />
                    {t.name}
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Teams */}
        <TabsContent value="teams">
          <Card>
            <CardHeader><CardTitle>Team Members & Equipment</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-semibold mb-3 block">Team Members</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-gray-200 rounded-[2px] p-3">
                  {teamMembers.map((tm) => (
                    <label key={tm.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={trip.team_member_ids.includes(String(tm.id))}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTrip({ ...trip, team_member_ids: [...trip.team_member_ids, String(tm.id)] });
                          } else {
                            setTrip({ ...trip, team_member_ids: trip.team_member_ids.filter((id) => id !== String(tm.id)) });
                          }
                        }}
                        className="rounded-[2px]"
                      />
                      {tm.name}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-base font-semibold mb-3 block">Equipment</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-gray-200 rounded-[2px] p-3">
                  {equipments.map((eq) => (
                    <label key={eq.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={trip.equipment_ids.includes(String(eq.id))}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTrip({ ...trip, equipment_ids: [...trip.equipment_ids, String(eq.id)] });
                          } else {
                            setTrip({ ...trip, equipment_ids: trip.equipment_ids.filter((id) => id !== String(eq.id)) });
                          }
                        }}
                        className="rounded-[2px]"
                      />
                      {eq.name}
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Meta */}
        <TabsContent value="meta">
          <Card>
            <CardHeader><CardTitle>SEO Meta</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>SEO Title</Label>
                <Input value={trip.seo_title} onChange={(e) => setTrip({ ...trip, seo_title: e.target.value })} placeholder="Meta title" />
              </div>
              <div className="space-y-2">
                <Label>SEO Description</Label>
                <Textarea value={trip.seo_description} onChange={(e) => setTrip({ ...trip, seo_description: e.target.value })} placeholder="Meta description" rows={3} />
              </div>
              <div className="space-y-2">
                <Label>SEO Keywords</Label>
                <Input value={trip.seo_keywords} onChange={(e) => setTrip({ ...trip, seo_keywords: e.target.value })} placeholder="keyword1, keyword2" />
              </div>
              <ImageUpload value={trip.seo_og_image} onChange={(url) => setTrip({ ...trip, seo_og_image: url })} label="OG Image" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
