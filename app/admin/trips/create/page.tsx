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
import { DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ImageUpload } from "@/components/admin/image-upload";
import { TextEditor } from "@/components/admin/text-editor";
import {
  Save, ArrowLeft, Plus, Trash2, Info, MapPin, FileText,
  Map as MapIcon, Calendar, Image, Video, Users, Package, Star,
  Link, Settings, Sparkles, HelpCircle, MessageSquareQuote,
  Search, CheckSquare, Square, X, Check, Filter, FolderPlus,
  ChevronDown
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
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
  activity_preference_ids: string[];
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
  group_size_prices: [], equipment_ids: [], team_member_ids: [], activity_preference_ids: [], similar_trip_ids: [],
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
  const [activityPreferences, setActivityPreferences] = useState<SelectItem[]>([]);
  const [faqSearch, setFaqSearch] = useState("");
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>("all");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);

  // Quick Add Category / FAQ modal states in Trips FAQ tab
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [isCreatingCat, setIsCreatingCat] = useState(false);

  const [addFaqOpen, setAddFaqOpen] = useState(false);
  const [newFaqCatId, setNewFaqCatId] = useState("");
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [isCreatingFaq, setIsCreatingFaq] = useState(false);

  // Expanded category IDs in Trip FAQs tab (initially empty Set -> minimized by default)
  const [expandedCatIds, setExpandedCatIds] = useState<Set<number | string>>(() => new Set());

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

      const [destData, eqData, tmData, gsData, trData, faqData, faqCatData, testData, actData] = await Promise.all([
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
        fetcher("activity preferences", () => api.get<SelectItem[]>("/admin/activity-preferences", { per_page: 200 })),
      ]);

      if (destData) setDestinations(destData);
      if (eqData) setEquipments(eqData);
      if (tmData) setTeamMembers(tmData);
      if (gsData) setGroupSizes(gsData);
      if (trData) setAllTrips(trData.filter((t) => t.id !== Number(id)));
      if (faqData) setAllFaqs(faqData);
      if (faqCatData) setFaqCategories(faqCatData);
      if (testData) setAllTestimonials(testData);
      if (actData) setActivityPreferences(actData);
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
        group_size_prices: Array.from(
          ((data.group_size_prices as Array<{ group_size_id: string | number; price: string | number }>) || [])
            .reduce((map, g) => {
              const gid = String(g.group_size_id);
              if (gid && gid !== "undefined" && gid !== "null") {
                map.set(gid, { group_size_id: gid, price: String(g.price ?? "") });
              }
              return map;
            }, new Map<string, { group_size_id: string; price: string }>())
            .values()
        ),
        equipment_ids: (data.equipment_ids as number[])?.map(String) || [],
        team_member_ids: (data.team_member_ids as number[])?.map(String) || [],
        activity_preference_ids: (data.activity_preference_ids as number[])?.map(String) || [],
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
        activity_preference_ids: trip.activity_preference_ids.map(Number),
        similar_trip_ids: trip.similar_trip_ids.map(Number),
        faq_ids: trip.faq_ids.map(Number),
        testimonial_ids: trip.testimonial_ids.map(Number),
        group_size_prices: Array.from(
          trip.group_size_prices
            .reduce((map, g) => {
              const gid = Number(g.group_size_id);
              if (gid && !isNaN(gid)) {
                map.set(gid, { group_size_id: gid, price: Number(g.price) || 0 });
              }
              return map;
            }, new Map<number, { group_size_id: number; price: number }>())
            .values()
        ),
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

  // FAQ Search & Filtering Helpers
  const searchQuery = faqSearch.toLowerCase().trim();

  // Helper to check if an individual FAQ matches the search query
  const faqMatchesQuery = (faq: FaqItem) => {
    if (!searchQuery) return true;
    const qMatch = faq.question?.toLowerCase().includes(searchQuery);
    const aClean = faq.answer?.toLowerCase().replace(/<[^>]+>/g, "") || "";
    const aMatch = aClean.includes(searchQuery);
    return Boolean(qMatch || aMatch);
  };

  // Categories to display: matches category dropdown AND (category name matches OR at least one FAQ inside matches)
  const categoriesToDisplay = faqCategories.filter((cat) => {
    const matchesDropdown =
      selectedFaqCategory === "all" || String(cat.id) === selectedFaqCategory;
    if (!matchesDropdown) return false;

    if (!searchQuery) return true;

    const catNameMatches = cat.name.toLowerCase().includes(searchQuery);
    const hasMatchingFaq = allFaqs.some(
      (f) => f.faq_category_id === cat.id && faqMatchesQuery(f)
    );

    return catNameMatches || hasMatchingFaq;
  });

  // Uncategorized FAQs matching filter
  const uncategorizedMatchingFaqs = allFaqs.filter((f) => {
    if (f.faq_category_id) return false;
    const matchesDropdown =
      selectedFaqCategory === "all" || selectedFaqCategory === "uncategorized";
    if (!matchesDropdown) return false;
    if (!searchQuery) return true;
    return faqMatchesQuery(f) || "uncategorized".includes(searchQuery) || "general".includes(searchQuery);
  });

  const showUncategorized = uncategorizedMatchingFaqs.length > 0;

  // Total filtered FAQs currently visible in the UI
  const filteredFaqs = [
    ...allFaqs.filter((faq) => {
      if (!faq.faq_category_id) return false;
      const cat = faqCategories.find((c) => c.id === faq.faq_category_id);
      if (!cat) return false;
      const matchesDropdown =
        selectedFaqCategory === "all" || String(cat.id) === selectedFaqCategory;
      if (!matchesDropdown) return false;
      if (!searchQuery) return true;
      const catNameMatches = cat.name.toLowerCase().includes(searchQuery);
      return catNameMatches || faqMatchesQuery(faq);
    }),
    ...uncategorizedMatchingFaqs,
  ];

  const selectAllFiltered = () => {
    const filteredIds = filteredFaqs.map((f) => String(f.id));
    const combined = Array.from(new Set([...trip.faq_ids, ...filteredIds]));
    setTrip({ ...trip, faq_ids: combined });
  };

  const toggleCatExpand = (catId: number | string) => {
    setExpandedCatIds((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  };

  const isAllCatsExpanded =
    categoriesToDisplay.length > 0 &&
    categoriesToDisplay.every((c) =>
      searchQuery ? true : expandedCatIds.has(c.id)
    );

  const toggleAllCatsExpand = () => {
    if (isAllCatsExpanded) {
      setExpandedCatIds(new Set());
    } else {
      const allIds = new Set<number | string>(categoriesToDisplay.map((c) => c.id));
      if (showUncategorized) allIds.add("uncategorized");
      setExpandedCatIds(allIds);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) {
      toast.error("Category name is required");
      return;
    }
    setIsCreatingCat(true);
    try {
      const res = await api.post<FaqCategoryItem>("/admin/faq-categories", {
        name: newCatName.trim(),
        description: newCatDesc.trim() || null,
        is_active: true,
        sort_order: faqCategories.length + 1,
      });
      if (res.data) {
        setFaqCategories((prev) => [...prev, res.data]);
        setSelectedFaqCategory(String(res.data.id));
        setNewCatName("");
        setNewCatDesc("");
        setAddCategoryOpen(false);
        toast.success(`Category "${res.data.name}" created!`);
      }
    } catch {
      toast.error("Failed to create FAQ category");
    } finally {
      setIsCreatingCat(false);
    }
  };

  const handleCreateFaq = async () => {
    if (!newFaqCatId) {
      toast.error("Please select a category");
      return;
    }
    if (!newFaqQuestion.trim()) {
      toast.error("Question is required");
      return;
    }
    if (!newFaqAnswer.trim()) {
      toast.error("Answer is required");
      return;
    }
    setIsCreatingFaq(true);
    try {
      const res = await api.post<FaqItem>("/admin/faqs", {
        faq_category_id: Number(newFaqCatId),
        question: newFaqQuestion.trim(),
        answer: newFaqAnswer.trim(),
        is_active: true,
        sort_order: allFaqs.length + 1,
      });
      if (res.data) {
        const selectedCat = faqCategories.find((c) => String(c.id) === newFaqCatId);
        const createdFaq: FaqItem = {
          ...res.data,
          faq_category_id: Number(newFaqCatId),
          faq_category: selectedCat ? { id: selectedCat.id, name: selectedCat.name } : undefined,
        };
        setAllFaqs((prev) => [...prev, createdFaq]);
        setTrip((prev) => ({
          ...prev,
          faq_ids: [...prev.faq_ids, String(res.data.id)],
        }));
        setNewFaqQuestion("");
        setNewFaqAnswer("");
        setAddFaqOpen(false);
        toast.success("FAQ created and added to trip!");
      }
    } catch {
      toast.error("Failed to create FAQ");
    } finally {
      setIsCreatingFaq(false);
    }
  };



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
          <TabsTrigger value="maps"><MapIcon className="h-3.5 w-3.5 mr-1" /> Maps</TabsTrigger>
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
                <Label>Activity Preferences</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-between font-normal"
                      disabled={activityPreferences.length === 0}
                    >
                      <span className="truncate">
                        {activityPreferences.length === 0
                          ? "No activity preferences available"
                          : trip.activity_preference_ids.length === 0
                            ? "Select activity preferences"
                            : `${trip.activity_preference_ids.length} selected`}
                      </span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-[var(--radix-dropdown-menu-trigger-width)] max-h-64 overflow-y-auto"
                  >
                    <DropdownMenuLabel className="flex items-center justify-between gap-4">
                      <span>Activity Preferences</span>
                      {trip.activity_preference_ids.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setTrip({ ...trip, activity_preference_ids: [] })}
                          className="text-xs font-normal text-gray-500 hover:text-red-600"
                        >
                          Clear all
                        </button>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {activityPreferences.map((activity) => (
                      <DropdownMenuCheckboxItem
                        key={activity.id}
                        checked={trip.activity_preference_ids.includes(String(activity.id))}
                        onSelect={(e) => e.preventDefault()}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setTrip({ ...trip, activity_preference_ids: [...trip.activity_preference_ids, String(activity.id)] });
                          } else {
                            setTrip({ ...trip, activity_preference_ids: trip.activity_preference_ids.filter((id) => id !== String(activity.id)) });
                          }
                        }}
                      >
                        {activity.name}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                {trip.activity_preference_ids.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {trip.activity_preference_ids.map((id) => {
                      const activity = activityPreferences.find((a) => String(a.id) === id);
                      if (!activity) return null;
                      return (
                        <Badge key={id} variant="secondary" className="gap-1">
                          {activity.name}
                          <button
                            type="button"
                            aria-label={`Remove ${activity.name}`}
                            onClick={() =>
                              setTrip({
                                ...trip,
                                activity_preference_ids: trip.activity_preference_ids.filter((value) => value !== id),
                              })
                            }
                            className="text-gray-500 hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                )}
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
                const existing = trip.group_size_prices.find((g) => String(g.group_size_id) === String(gs.id));
                return (
                  <div key={gs.id} className="flex items-center gap-3">
                    <span className="text-sm font-medium w-32">{gs.name}</span>
                    <Input
                      type="number"
                      placeholder="Price"
                      value={existing?.price ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updated = trip.group_size_prices.filter((g) => String(g.group_size_id) !== String(gs.id));
                        if (val !== "") {
                          updated.push({ group_size_id: String(gs.id), price: val });
                        }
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
            <Card>              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-[#32A85A]" />
                      <span>Trip FAQs</span>
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Search and select Frequently Asked Questions by category to display on this trip page.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setAddCategoryOpen(true)}
                      className="h-8 text-xs font-semibold border-sky-600/40 text-sky-700 hover:bg-sky-50"
                    >
                      <FolderPlus className="w-3.5 h-3.5 mr-1 text-sky-600" />
                      + Add Category
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (selectedFaqCategory !== "all" && selectedFaqCategory !== "uncategorized") {
                          setNewFaqCatId(selectedFaqCategory);
                        } else if (faqCategories.length > 0) {
                          setNewFaqCatId(String(faqCategories[0].id));
                        }
                        setAddFaqOpen(true);
                      }}
                      className="h-8 text-xs font-semibold border-emerald-600/40 text-[#32A85A] hover:bg-emerald-50"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      + Add FAQ
                    </Button>
                    <Badge variant="outline" className="self-start sm:self-auto px-3 py-1.5 font-semibold text-xs sm:text-sm border-[#32A85A]/40 text-[#32A85A] bg-[#F4FAF6]">
                      {trip.faq_ids.length} of {allFaqs.length} FAQs Selected
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {allFaqs.length === 0 && faqCategories.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-gray-200 rounded-lg">
                    <HelpCircle className="w-9 h-9 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 font-medium text-sm">No FAQs found in the database.</p>
                    <p className="text-xs text-gray-400 mt-0.5">Click &ldquo;+ Add Category&rdquo; or &ldquo;+ Add FAQ&rdquo; above to get started.</p>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <Button type="button" size="sm" onClick={() => setAddCategoryOpen(true)}>
                        <FolderPlus className="w-3.5 h-3.5 mr-1" /> Add First Category
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Search & Category Filter Toolbar */}
                    <div className="flex flex-col md:flex-row gap-3 bg-gray-50/80 p-3 rounded-lg border border-gray-200">
                      {/* Search input (Searches question, answer, category) */}
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          value={faqSearch}
                          onChange={(e) => setFaqSearch(e.target.value)}
                          placeholder="Search FAQs by question, answer, or category (e.g. visa, fitness, altitude, gear)..."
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

                      {/* Category Filter Dropdown */}
                      <div className="w-full md:w-64 shrink-0">
                        <Select value={selectedFaqCategory} onValueChange={setSelectedFaqCategory}>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="All Categories" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">
                              All Categories ({allFaqs.length} FAQs)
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
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={toggleAllCatsExpand}
                          className="bg-white text-xs text-gray-700 hover:bg-gray-100 border-gray-300"
                        >
                          <ChevronDown className={`w-3.5 h-3.5 mr-1 transition-transform duration-200 ${isAllCatsExpanded ? "rotate-180" : ""}`} />
                          {isAllCatsExpanded ? "Collapse All" : "Expand All"}
                        </Button>
                        {filteredFaqs.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={selectAllFiltered}
                            className="bg-white text-xs text-[#32A85A] hover:bg-emerald-50 hover:text-[#288849] border-emerald-200 font-semibold"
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

                    {/* Search Feedback indicator if searching */}
                    {searchQuery && (
                      <div className="flex items-center justify-between px-3 py-2 bg-sky-50/80 border border-sky-200 rounded-lg text-xs text-sky-900">
                        <div className="flex items-center gap-2">
                          <Search className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span>
                            Showing <strong>{filteredFaqs.length}</strong> matching {filteredFaqs.length === 1 ? "FAQ" : "FAQs"} for &ldquo;{faqSearch}&rdquo;
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFaqSearch("")}
                          className="h-6 px-2 text-xs text-sky-700 hover:bg-sky-100"
                        >
                          Clear Search
                        </Button>
                      </div>
                    )}

                    {/* Category Quick Add / Toggle Strip */}
                    {faqCategories.length > 0 && (
                      <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                          <span className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                            <FolderPlus className="w-3.5 h-3.5 text-sky-600" />
                            Category Quick-Select (Click to toggle &amp; expand):
                          </span>
                          <span className="text-[11px] text-gray-500">
                            Green = All Added, Blue = Partial
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {faqCategories.map((cat) => {
                            const catFaqs = allFaqs.filter((f) => f.faq_category_id === cat.id);
                            const selectedCount = catFaqs.filter((f) => trip.faq_ids.includes(String(f.id))).length;
                            const isAllSelected = catFaqs.length > 0 && selectedCount === catFaqs.length;
                            const isPartial = selectedCount > 0 && !isAllSelected;

                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => {
                                  if (catFaqs.length === 0) {
                                    setNewFaqCatId(String(cat.id));
                                    setAddFaqOpen(true);
                                  } else if (isAllSelected) {
                                    deselectAllInCat(cat.id);
                                  } else {
                                    selectAllInCat(cat.id);
                                    // Expand category so user can inspect the selected FAQs
                                    setExpandedCatIds((prev) => new Set([...prev, cat.id]));
                                  }
                                }}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                                  isAllSelected
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                                    : isPartial
                                    ? "bg-sky-50 border-sky-300 text-sky-800 hover:bg-sky-100"
                                    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                                }`}
                                title={`Click to toggle all ${catFaqs.length} FAQs in ${cat.name}`}
                              >
                                <span>{cat.name}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    isAllSelected
                                      ? "bg-emerald-200/70 text-emerald-900"
                                      : isPartial
                                      ? "bg-sky-200/70 text-sky-900"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {selectedCount}/{catFaqs.length}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Filtered FAQs / Categories Empty State */}
                    {categoriesToDisplay.length === 0 && !showUncategorized && (
                      <div className="text-center py-8 border border-dashed border-gray-200 rounded-lg">
                        <Search className="w-7 h-7 text-gray-400 mx-auto mb-1.5" />
                        <p className="text-gray-600 font-medium text-sm">
                          {faqSearch ? `No FAQs found matching "${faqSearch}".` : "No categories found."}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Try searching for another question or keyword, or create a new FAQ below.
                        </p>
                        <div className="mt-3 flex items-center justify-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => { setFaqSearch(""); setSelectedFaqCategory("all"); }}
                            className="text-xs"
                          >
                            Reset Search
                          </Button>
                          {faqSearch && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                setNewFaqQuestion(faqSearch);
                                setAddFaqOpen(true);
                              }}
                              className="text-xs bg-[#00456C] text-white hover:bg-[#003857]"
                            >
                              <Plus className="w-3.5 h-3.5 mr-1" />
                              Create FAQ &ldquo;{faqSearch}&rdquo;
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Category-wise Accordions / Grouped Sections */}
                    <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                      {/* Render categorized FAQs */}
                      {categoriesToDisplay.map((cat) => {
                        const catAllFaqs = allFaqs.filter((f) => f.faq_category_id === cat.id);
                        const catNameMatches = searchQuery ? cat.name.toLowerCase().includes(searchQuery) : false;
                        const catFaqsToDisplay = catAllFaqs.filter((f) => {
                          if (!searchQuery || catNameMatches) return true;
                          return faqMatchesQuery(f);
                        });

                        const selectedInCat = catAllFaqs.filter((f) => trip.faq_ids.includes(String(f.id)));
                        const isAllCatSelected = catFaqsToDisplay.length > 0 && catFaqsToDisplay.every((f) => trip.faq_ids.includes(String(f.id)));
                        // Auto-expand category if active search query exists so matching FAQs are immediately visible
                        const isExpanded = searchQuery ? true : expandedCatIds.has(cat.id);

                        return (
                          <div key={cat.id} className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-xs">
                            {/* Clickable Category Header */}
                            <div
                              onClick={() => toggleCatExpand(cat.id)}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-gray-50/90 border-b border-gray-200 cursor-pointer hover:bg-gray-100/90 transition-colors select-none"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`p-0.5 rounded text-gray-500 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}>
                                  <ChevronDown className="w-4 h-4" />
                                </div>
                                <h4 className="font-semibold text-sm text-gray-900">{cat.name}</h4>
                                <Badge variant="secondary" className="text-[11px] font-medium bg-white text-gray-600 border border-gray-200">
                                  {selectedInCat.length} of {catAllFaqs.length} Selected
                                </Badge>
                                {searchQuery && catFaqsToDisplay.length !== catAllFaqs.length && (
                                  <Badge variant="outline" className="text-[10px] font-semibold bg-sky-50 text-sky-700 border-sky-200">
                                    {catFaqsToDisplay.length} matching
                                  </Badge>
                                )}
                                <span className="text-[11px] text-gray-400 font-normal hidden sm:inline">
                                  ({isExpanded ? "Click to minimize" : "Click to expand"})
                                </span>
                              </div>
                              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                {catFaqsToDisplay.length > 0 && (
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
                                        Deselect All ({catFaqsToDisplay.length})
                                      </>
                                    ) : (
                                      <>
                                        <Check className="w-3.5 h-3.5 mr-1" />
                                        Select All ({catFaqsToDisplay.length})
                                      </>
                                    )}
                                  </Button>
                                )}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setNewFaqCatId(String(cat.id));
                                    setAddFaqOpen(true);
                                  }}
                                  className="h-7 px-2 text-xs text-[#00456C] hover:bg-sky-50"
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  Add FAQ
                                </Button>
                              </div>
                            </div>

                            {/* FAQs in this category (Shown when expanded or searching) */}
                            {isExpanded && (
                              <div className="animate-in fade-in duration-150">
                                {catFaqsToDisplay.length === 0 ? (
                                  <div className="p-4 text-center text-xs text-gray-500">
                                    <span>No FAQs match in this category.</span>
                                    <Button
                                      type="button"
                                      variant="link"
                                      size="sm"
                                      onClick={() => {
                                        setNewFaqCatId(String(cat.id));
                                        if (searchQuery) setNewFaqQuestion(faqSearch);
                                        setAddFaqOpen(true);
                                      }}
                                      className="text-xs text-[#00456C] font-semibold ml-2 p-0 h-auto"
                                    >
                                      + Add New FAQ
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-3.5 bg-white">
                                    {catFaqsToDisplay.map((faq) => {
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
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Render uncategorized FAQs if any */}
                      {showUncategorized && uncategorizedMatchingFaqs.length > 0 && (
                        (() => {
                          const isUncatExpanded = searchQuery ? true : expandedCatIds.has("uncategorized");
                          const uncatSelectedCount = uncategorizedMatchingFaqs.filter((f) => trip.faq_ids.includes(String(f.id))).length;
                          const isAllUncatSelected = uncategorizedMatchingFaqs.length > 0 && uncatSelectedCount === uncategorizedMatchingFaqs.length;

                          return (
                            <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-xs">
                              {/* Clickable Uncategorized Header */}
                              <div
                                onClick={() => toggleCatExpand("uncategorized")}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-gray-50/90 border-b border-gray-200 cursor-pointer hover:bg-gray-100/90 transition-colors select-none"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className={`p-0.5 rounded text-gray-500 transition-transform duration-200 ${isUncatExpanded ? "rotate-180" : ""}`}>
                                    <ChevronDown className="w-4 h-4" />
                                  </div>
                                  <h4 className="font-semibold text-sm text-gray-900">Uncategorized FAQs</h4>
                                  <Badge variant="secondary" className="text-[11px] font-medium bg-white text-gray-600 border border-gray-200">
                                    {uncatSelectedCount} of {uncategorizedMatchingFaqs.length} Selected
                                  </Badge>
                                  <span className="text-[11px] text-gray-400 font-normal hidden sm:inline">
                                    ({isUncatExpanded ? "Click to minimize" : "Click to expand"})
                                  </span>
                                </div>
                                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      if (isAllUncatSelected) {
                                        deselectAllInCat(null);
                                      } else {
                                        selectAllInCat(null);
                                      }
                                    }}
                                    className="h-7 px-2.5 text-xs font-semibold bg-white text-[#32A85A] border-emerald-200 hover:bg-emerald-50"
                                  >
                                    <Check className="w-3.5 h-3.5 mr-1" />
                                    {isAllUncatSelected ? "Deselect Uncategorized" : `Select All Uncategorized (${uncategorizedMatchingFaqs.length})`}
                                  </Button>
                                </div>
                              </div>

                              {/* Uncategorized FAQs body */}
                              {isUncatExpanded && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-3.5 bg-white animate-in fade-in duration-150">
                                  {uncategorizedMatchingFaqs.map((faq) => {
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
                              )}
                            </div>
                          );
                        })()
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Quick Add FAQ Category Dialog */}
            <Dialog open={addCategoryOpen} onOpenChange={setAddCategoryOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-base font-semibold">
                    <FolderPlus className="w-4 h-4 text-sky-600" />
                    Add FAQ Category
                  </DialogTitle>
                  <DialogDescription className="text-xs text-gray-500">
                    Create a new FAQ category. It will immediately be available to organize questions for this trip.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Category Name *</Label>
                    <Input
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Everest Base Camp Weather And Temperature"
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Description (Optional)</Label>
                    <Textarea
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Brief note or summary of this category..."
                      rows={2}
                      className="text-sm"
                    />
                  </div>
                </div>
                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAddCategoryOpen(false)}
                    disabled={isCreatingCat}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCreateCategory}
                    disabled={isCreatingCat || !newCatName.trim()}
                    className="bg-[#00456C] hover:bg-[#003857] text-white"
                  >
                    {isCreatingCat ? "Creating..." : "Create Category"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Quick Add FAQ Dialog */}
            <Dialog open={addFaqOpen} onOpenChange={setAddFaqOpen}>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-base font-semibold">
                    <Plus className="w-4 h-4 text-[#32A85A]" />
                    Add Frequently Asked Question
                  </DialogTitle>
                  <DialogDescription className="text-xs text-gray-500">
                    Create a new FAQ and automatically attach it to this trip.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Category *</Label>
                    <Select value={newFaqCatId} onValueChange={setNewFaqCatId}>
                      <SelectTrigger className="w-full text-sm">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {faqCategories.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Question *</Label>
                    <Input
                      value={newFaqQuestion}
                      onChange={(e) => setNewFaqQuestion(e.target.value)}
                      placeholder="e.g. What kind of weather and temperature can I expect while trekking?"
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Answer *</Label>
                    <Textarea
                      value={newFaqAnswer}
                      onChange={(e) => setNewFaqAnswer(e.target.value)}
                      placeholder="Provide a detailed and helpful answer..."
                      rows={4}
                      className="text-sm"
                    />
                  </div>
                </div>
                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAddFaqOpen(false)}
                    disabled={isCreatingFaq}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCreateFaq}
                    disabled={isCreatingFaq || !newFaqQuestion.trim() || !newFaqAnswer.trim() || !newFaqCatId}
                    className="bg-[#32A85A] hover:bg-[#288849] text-white"
                  >
                    {isCreatingFaq ? "Saving..." : "Create & Add to Trip"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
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
