"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Save,
  Settings,
  Globe,
  Mail,
  Image,
  Plus,
  Trash2,
  FolderOpen,
  LayoutGrid,
  Compass,
  Mountain,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/admin/image-upload";
import { FilePicker } from "@/components/admin/file-picker";

interface SimpleTrip {
  id: number;
  title: string;
  slug: string;
  default_price: number;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [associationPickerIdx, setAssociationPickerIdx] = useState<number | null>(null);
  const [availableTrips, setAvailableTrips] = useState<SimpleTrip[]>([]);

  const fetchSettings = useCallback(async () => {
    try {
      const response = await api.get<Record<string, unknown>>("/admin/settings");
      const raw = response.data;
      const flat: Record<string, string> = {};
      if (raw && typeof raw === "object") {
        Object.entries(raw).forEach(([k, v]) => {
          if (v && typeof v === "object" && !Array.isArray(v)) {
            Object.entries(v as Record<string, unknown>).forEach(([subK, subV]) => {
              flat[subK] = subV !== null && subV !== undefined ? String(subV) : "";
            });
          } else {
            flat[k] = v !== null && v !== undefined ? String(v) : "";
          }
        });
      }
      setSettings(flat);
    } catch {
      toast.error("Failed to load settings");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    api
      .get<{ data?: SimpleTrip[] } | SimpleTrip[]>("/admin/trips?per_page=100")
      .then((res) => {
        if (res.data) {
          if ("data" in res.data && Array.isArray(res.data.data)) {
            setAvailableTrips(res.data.data);
          } else if (Array.isArray(res.data)) {
            setAvailableTrips(res.data);
          }
        }
      })
      .catch(() => {
        api.get<SimpleTrip[]>("/trips/active").then((r) => {
          if (Array.isArray(r.data)) setAvailableTrips(r.data);
        }).catch(() => {});
      });
  }, []);

  const handleSave = async (group?: string) => {
    setIsSaving(true);
    try {
      if (group) {
        await api.put(`/admin/settings/${group}`, { settings });
      } else {
        await api.put("/admin/settings", { settings });
      }
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const updateSliderItem = (index: number, field: string, value: string) => {
    const items = JSON.parse(settings.slider_items || "[]") as Array<Record<string, string>>;
    items[index] = { ...items[index], [field]: value };
    setSettings((prev) => ({ ...prev, slider_items: JSON.stringify(items) }));
  };

  const addSliderItem = () => {
    const items = JSON.parse(settings.slider_items || "[]") as Array<Record<string, string>>;
    items.push({ title: "", icon: "", description: "" });
    setSettings((prev) => ({ ...prev, slider_items: JSON.stringify(items) }));
  };

  const removeSliderItem = (index: number) => {
    const items = JSON.parse(settings.slider_items || "[]") as Array<Record<string, string>>;
    items.splice(index, 1);
    setSettings((prev) => ({ ...prev, slider_items: JSON.stringify(items) }));
  };

  const sliderItems = JSON.parse(settings.slider_items || "[]") as Array<Record<string, string>>;

  // 4 Slot helper for Explore Nepal's Treks
  const getExploreTreksSlots = (): (number | "")[] => {
    try {
      const parsed = JSON.parse(settings.homepage_explore_treks_ids || "[]");
      if (Array.isArray(parsed)) {
        return [parsed[0] ?? "", parsed[1] ?? "", parsed[2] ?? "", parsed[3] ?? ""];
      }
    } catch {}
    return ["", "", "", ""];
  };

  const updateExploreTreksSlot = (slotIdx: number, tripIdStr: string) => {
    const current = getExploreTreksSlots();
    current[slotIdx] = tripIdStr ? Number(tripIdStr) : "";
    const valid = current.filter((id): id is number => typeof id === "number" && id > 0);
    setSettings((prev) => ({ ...prev, homepage_explore_treks_ids: JSON.stringify(valid) }));
  };

  // Multi-select helper for Explore Your Ways
  const getExploreWaysIds = (): number[] => {
    try {
      const parsed = JSON.parse(settings.homepage_explore_ways_ids || "[]");
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  };

  const toggleExploreWaysId = (tripId: number) => {
    const current = getExploreWaysIds();
    const next = current.includes(tripId)
      ? current.filter((id) => id !== tripId)
      : [...current, tripId];
    setSettings((prev) => ({ ...prev, homepage_explore_ways_ids: JSON.stringify(next) }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
      </div>
    );
  }

  const exploreTreksSlots = getExploreTreksSlots();
  const exploreWaysIds = getExploreWaysIds();

  return (
    <div className="space-y-6 max-w-6xl pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1">Manage global website settings and homepage content layout</p>
        </div>
        <Button onClick={() => handleSave()} disabled={isSaving} className="bg-[#136ca7] hover:bg-[#073b63]">
          <Save className="h-4 w-4 mr-1.5" />
          {isSaving ? "Saving..." : "Save All Settings"}
        </Button>
      </div>

      <Tabs defaultValue="homepage">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1 bg-gray-100/80">
          <TabsTrigger value="homepage" className="gap-1.5 font-semibold text-xs sm:text-sm">
            <LayoutGrid className="h-3.5 w-3.5" /> Homepage Sections
          </TabsTrigger>
          <TabsTrigger value="general" className="gap-1.5 font-semibold text-xs sm:text-sm">
            <Settings className="h-3.5 w-3.5" /> General
          </TabsTrigger>
          <TabsTrigger value="contact" className="gap-1.5 font-semibold text-xs sm:text-sm">
            <Mail className="h-3.5 w-3.5" /> Contact
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-1.5 font-semibold text-xs sm:text-sm">
            <Globe className="h-3.5 w-3.5" /> SEO
          </TabsTrigger>
          <TabsTrigger value="slider" className="gap-1.5 font-semibold text-xs sm:text-sm">
            <Image className="h-3.5 w-3.5" /> Hero Slider
          </TabsTrigger>
          <TabsTrigger value="associations" className="gap-1.5 font-semibold text-xs sm:text-sm">
            <Layers className="h-3.5 w-3.5" /> Associations
          </TabsTrigger>
        </TabsList>

        {/* 1. HOMEPAGE SECTIONS TAB */}
        <TabsContent value="homepage" className="space-y-6 mt-6">
          {/* Section 1: Explore Nepal's Treks (4 Slots) */}
          <Card className="border-emerald-200/60 shadow-xs">
            <CardHeader className="bg-emerald-50/50 border-b border-emerald-100/60 pb-4">
              <div className="flex items-center gap-2 text-emerald-800">
                <Compass className="h-5 w-5 text-emerald-600" />
                <CardTitle className="text-lg">1. Explore Nepal's Treks (4 Signature Cards)</CardTitle>
              </div>
              <CardDescription>
                Select exactly which 4 treks to display in the tall cards section on the homepage.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Tag / Subtitle</Label>
                  <Input
                    value={settings.homepage_explore_treks_tag || ""}
                    onChange={(e) => updateSetting("homepage_explore_treks_tag", e.target.value)}
                    placeholder="Signature adventures"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input
                    value={settings.homepage_explore_treks_title || ""}
                    onChange={(e) => updateSetting("homepage_explore_treks_title", e.target.value)}
                    placeholder="Explore Nepal’s Treks"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link Text</Label>
                  <Input
                    value={settings.homepage_explore_treks_link_text || ""}
                    onChange={(e) => updateSetting("homepage_explore_treks_link_text", e.target.value)}
                    placeholder="View all treks"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input
                    value={settings.homepage_explore_treks_link_url || ""}
                    onChange={(e) => updateSetting("homepage_explore_treks_link_url", e.target.value)}
                    placeholder="/trips"
                  />
                </div>
              </div>

              {/* 4 Slots Grid */}
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/70 space-y-4">
                <div>
                  <Label className="text-sm font-bold text-gray-800">Featured Treks (4 Slots)</Label>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Pick a specific trek for each of the 4 slots. If left unselected, popular trips will display automatically.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const selectedId = exploreTreksSlots[slotIdx];
                    const selectedTrip = availableTrips.find((t) => t.id === selectedId);

                    return (
                      <div key={slotIdx} className="bg-white p-3.5 rounded-lg border border-gray-200 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-full">
                            Card Slot #{slotIdx + 1}
                          </span>
                          {selectedId && (
                            <button
                              type="button"
                              onClick={() => updateExploreTreksSlot(slotIdx, "")}
                              className="text-[11px] text-red-500 hover:text-red-700 font-medium"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        <select
                          className="w-full text-xs bg-white border border-gray-200 rounded-md p-2 text-gray-800 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                          value={selectedId || ""}
                          onChange={(e) => updateExploreTreksSlot(slotIdx, e.target.value)}
                        >
                          <option value="">-- Auto / Default --</option>
                          {availableTrips.map((trip) => (
                            <option key={trip.id} value={trip.id}>
                              {trip.title} (USD {trip.default_price})
                            </option>
                          ))}
                        </select>

                        {selectedTrip ? (
                          <div className="text-xs text-gray-600 bg-emerald-50/50 p-2 rounded border border-emerald-100/50 space-y-1">
                            <p className="font-semibold text-gray-900 line-clamp-1">{selectedTrip.title}</p>
                            <p className="text-[11px] text-emerald-700 font-medium">USD {selectedTrip.default_price.toLocaleString()}</p>
                          </div>
                        ) : (
                          <p className="text-[11px] text-gray-400 italic">Showing default popular trip</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Explore Your Ways (Beyond the Trail) */}
          <Card className="border-sky-200/60 shadow-xs">
            <CardHeader className="bg-sky-50/50 border-b border-sky-100/60 pb-4">
              <div className="flex items-center gap-2 text-sky-900">
                <Mountain className="h-5 w-5 text-sky-600" />
                <CardTitle className="text-lg">2. Explore Your Ways (Beyond the Trail)</CardTitle>
              </div>
              <CardDescription>
                Configure the sliding trips section and select specific discounted/featured treks to highlight.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Tag / Subtitle</Label>
                  <Input
                    value={settings.homepage_explore_ways_tag || ""}
                    onChange={(e) => updateSetting("homepage_explore_ways_tag", e.target.value)}
                    placeholder="Beyond the trail"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input
                    value={settings.homepage_explore_ways_title || ""}
                    onChange={(e) => updateSetting("homepage_explore_ways_title", e.target.value)}
                    placeholder="Explore your ways"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link Text</Label>
                  <Input
                    value={settings.homepage_explore_ways_link_text || ""}
                    onChange={(e) => updateSetting("homepage_explore_ways_link_text", e.target.value)}
                    placeholder="See all Destination"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input
                    value={settings.homepage_explore_ways_link_url || ""}
                    onChange={(e) => updateSetting("homepage_explore_ways_link_url", e.target.value)}
                    placeholder="/destinations"
                  />
                </div>
              </div>

              {/* Trip Selection Multi-picker */}
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-bold text-gray-800">Select Treks for Explore Your Ways</Label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Click treks below to include them in the slider. ({exploreWaysIds.length} selected)
                    </p>
                  </div>
                  {exploreWaysIds.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSettings((p) => ({ ...p, homepage_explore_ways_ids: "[]" }))}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      Reset to All
                    </Button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 p-2 bg-white rounded-lg border border-gray-200">
                  {availableTrips.map((trip) => {
                    const isSelected = exploreWaysIds.includes(trip.id);
                    return (
                      <div
                        key={trip.id}
                        onClick={() => toggleExploreWaysId(trip.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-md border cursor-pointer transition-all ${
                          isSelected
                            ? "bg-sky-50 border-sky-300 text-sky-900 font-semibold"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
                            isSelected ? "bg-sky-600 border-sky-600 text-white" : "border-gray-300 bg-white"
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs truncate">{trip.title}</p>
                          <p className="text-[10px] text-gray-400 font-normal">USD {trip.default_price.toLocaleString()}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Travel with Confidence (About Expertise) */}
          <Card className="border-indigo-200/60 shadow-xs">
            <CardHeader className="bg-indigo-50/50 border-b border-indigo-100/60 pb-4">
              <CardTitle className="text-lg text-indigo-900">3. Travel With Confidence (Our Expertise Banner)</CardTitle>
              <CardDescription>Manage the blue showcase banner and the 3-image photo collage.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tag</Label>
                  <Input
                    value={settings.homepage_about_tag || ""}
                    onChange={(e) => updateSetting("homepage_about_tag", e.target.value)}
                    placeholder="Travel with confidence"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={settings.homepage_about_title || ""}
                    onChange={(e) => updateSetting("homepage_about_title", e.target.value)}
                    placeholder="Your Journey. Our Expertise."
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Description Paragraph 1</Label>
                  <Textarea
                    value={settings.homepage_about_desc1 || ""}
                    onChange={(e) => updateSetting("homepage_about_desc1", e.target.value)}
                    placeholder="With years of experience in Himalayan travel..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Description Paragraph 2</Label>
                  <Textarea
                    value={settings.homepage_about_desc2 || ""}
                    onChange={(e) => updateSetting("homepage_about_desc2", e.target.value)}
                    placeholder="From tailored itineraries to 24/7 medical & logistical backup..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button Text</Label>
                  <Input
                    value={settings.homepage_about_btn_text || ""}
                    onChange={(e) => updateSetting("homepage_about_btn_text", e.target.value)}
                    placeholder="Start your treks"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button URL</Label>
                  <Input
                    value={settings.homepage_about_btn_url || ""}
                    onChange={(e) => updateSetting("homepage_about_btn_url", e.target.value)}
                    placeholder="/trips"
                  />
                </div>
              </div>

              {/* Collage Images */}
              <div className="border-t border-gray-200 pt-4">
                <Label className="font-bold text-gray-800 mb-3 block">Collage Showcase Images (3 Photos)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <ImageUpload
                    label="Collage Photo 1 (Top Left)"
                    value={settings.homepage_about_img1}
                    onChange={(url) => updateSetting("homepage_about_img1", url || "")}
                  />
                  <ImageUpload
                    label="Collage Photo 2 (Bottom Left)"
                    value={settings.homepage_about_img2}
                    onChange={(url) => updateSetting("homepage_about_img2", url || "")}
                  />
                  <ImageUpload
                    label="Collage Photo 3 (Tall Right)"
                    value={settings.homepage_about_img3}
                    onChange={(url) => updateSetting("homepage_about_img3", url || "")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Discover Himalayan Regions */}
          <Card className="shadow-xs">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg">4. Discover Himalayan Regions</CardTitle>
              <CardDescription>Header texts for the regions slider.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Tag</Label>
                  <Input
                    value={settings.homepage_regions_tag || ""}
                    onChange={(e) => updateSetting("homepage_regions_tag", e.target.value)}
                    placeholder="Explore your ways"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input
                    value={settings.homepage_regions_title || ""}
                    onChange={(e) => updateSetting("homepage_regions_title", e.target.value)}
                    placeholder="Discover the Himalayan Regions"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 5: Mountain CTA Banner */}
          <Card className="shadow-xs">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg">5. Mountain Call-To-Action Banner</CardTitle>
              <CardDescription>Configure the full-width expert consultation banner.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Banner Heading</Label>
                  <Input
                    value={settings.homepage_cta_title || ""}
                    onChange={(e) => updateSetting("homepage_cta_title", e.target.value)}
                    placeholder="Where Will the Mountains Take You?"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button Label</Label>
                  <Input
                    value={settings.homepage_cta_btn_text || ""}
                    onChange={(e) => updateSetting("homepage_cta_btn_text", e.target.value)}
                    placeholder="Talk to an Expert"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Banner Subtitle / Description</Label>
                  <Textarea
                    value={settings.homepage_cta_desc || ""}
                    onChange={(e) => updateSetting("homepage_cta_desc", e.target.value)}
                    placeholder="Your next Himalayan adventure is closer than you think..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp Number / Contact Link</Label>
                  <Input
                    value={settings.homepage_cta_whatsapp || ""}
                    onChange={(e) => updateSetting("homepage_cta_whatsapp", e.target.value)}
                    placeholder="+977 9844555766"
                  />
                </div>
                <div className="space-y-2">
                  <ImageUpload
                    label="Banner Background Image"
                    value={settings.homepage_cta_bg_image}
                    onChange={(url) => updateSetting("homepage_cta_bg_image", url || "")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 6: Travel Stories & Updates */}
          <Card className="shadow-xs">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-lg">6. Travel Stories & Updates (Blogs)</CardTitle>
              <CardDescription>Header and links for the blog articles section.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Section Tag</Label>
                  <Input
                    value={settings.homepage_stories_tag || ""}
                    onChange={(e) => updateSetting("homepage_stories_tag", e.target.value)}
                    placeholder="Travel Stories & updates"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Section Title</Label>
                  <Input
                    value={settings.homepage_stories_title || ""}
                    onChange={(e) => updateSetting("homepage_stories_title", e.target.value)}
                    placeholder="Your Journey"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link Text</Label>
                  <Input
                    value={settings.homepage_stories_link_text || ""}
                    onChange={(e) => updateSetting("homepage_stories_link_text", e.target.value)}
                    placeholder="See all Blogs"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input
                    value={settings.homepage_stories_link_url || ""}
                    onChange={(e) => updateSetting("homepage_stories_link_url", e.target.value)}
                    placeholder="/blogs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={() => handleSave("homepage")} disabled={isSaving} className="bg-[#136ca7] hover:bg-[#073b63] w-full py-6 text-base font-semibold">
            <Save className="h-5 w-5 mr-2" />
            {isSaving ? "Saving..." : "Save All Homepage Settings"}
          </Button>
        </TabsContent>

        {/* General */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic site configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Site Name</Label>
                <Input value={settings.site_name || ""} onChange={(e) => updateSetting("site_name", e.target.value)} placeholder="My Travel Site" />
              </div>
              <div className="space-y-2">
                <Label>Site Description</Label>
                <Textarea value={settings.site_description || ""} onChange={(e) => updateSetting("site_description", e.target.value)} placeholder="Site description" rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Site Address</Label>
                <Textarea value={settings.site_address || ""} onChange={(e) => updateSetting("site_address", e.target.value)} placeholder="Full address" rows={2} />
              </div>
              <div className="space-y-2">
                <ImageUpload
                  label="Site Logo"
                  value={settings.site_logo}
                  onChange={(url) => updateSetting("site_logo", url || "")}
                />
              </div>
              <div className="space-y-2">
                <ImageUpload
                  label="Favicon"
                  value={settings.site_favicon}
                  onChange={(url) => updateSetting("site_favicon", url || "")}
                />
              </div>
              <Button onClick={() => handleSave("general")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save General
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact */}
        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Contact Settings</CardTitle>
              <CardDescription>Contact information displayed on the site</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input type="email" value={settings.site_email || ""} onChange={(e) => updateSetting("site_email", e.target.value)} placeholder="contact@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input value={settings.site_phone || ""} onChange={(e) => updateSetting("site_phone", e.target.value)} placeholder="+1 234 567 890" />
              </div>
              <div className="space-y-2">
                <Label>WhatsApp Number</Label>
                <Input value={settings.site_whatsapp || ""} onChange={(e) => updateSetting("site_whatsapp", e.target.value)} placeholder="+977 9844555766" />
              </div>
              <Button onClick={() => handleSave("contact")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save Contact
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO */}
        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle>SEO Settings</CardTitle>
              <CardDescription>Search engine optimization settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Default Meta Title</Label>
                <Input value={settings.seo_title || ""} onChange={(e) => updateSetting("seo_title", e.target.value)} placeholder="SEO title" />
              </div>
              <div className="space-y-2">
                <Label>Default Meta Description</Label>
                <Textarea value={settings.seo_description || ""} onChange={(e) => updateSetting("seo_description", e.target.value)} placeholder="SEO description" rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Default Meta Keywords</Label>
                <Input value={settings.seo_keywords || ""} onChange={(e) => updateSetting("seo_keywords", e.target.value)} placeholder="keyword1, keyword2" />
              </div>
              <div className="space-y-2">
                <Label>Google Analytics ID</Label>
                <Input value={settings.google_analytics_id || ""} onChange={(e) => updateSetting("google_analytics_id", e.target.value)} placeholder="G-XXXXXXXXXX" />
              </div>
              <div className="space-y-2">
                <ImageUpload
                  label="Default OG / Social Share Image"
                  value={settings.seo_og_image}
                  onChange={(url) => updateSetting("seo_og_image", url || "")}
                />
              </div>
              <Button onClick={() => handleSave("seo")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save SEO
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hero Slider */}
        <TabsContent value="slider">
          <Card>
            <CardHeader>
              <CardTitle>Hero Slider Settings</CardTitle>
              <CardDescription>Configure the homepage hero banner and search options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Enable Search Bar */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <Label className="font-medium">Enable Search Bar</Label>
                  <p className="text-xs text-gray-500 mt-0.5">Show search bar on the hero slider</p>
                </div>
                <Switch
                  checked={settings.slider_search_enabled === "true"}
                  onCheckedChange={(c) => updateSetting("slider_search_enabled", String(c))}
                />
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-4">
                {/* Header Tag */}
                <div className="space-y-2">
                  <Label>Header Tag</Label>
                  <Input
                    value={settings.slider_header_tag || ""}
                    onChange={(e) => updateSetting("slider_header_tag", e.target.value)}
                    placeholder="e.g. #1 Travel Company"
                  />
                </div>

                {/* Title */}
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Textarea
                    value={settings.slider_title || ""}
                    onChange={(e) => updateSetting("slider_title", e.target.value)}
                    placeholder="e.g. Discover Your Next Adventure"
                    rows={2}
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <Label className="font-medium mb-3 block">Buttons</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Button 1 */}
                  <div className="space-y-2 p-3 border border-gray-200 rounded-lg">
                    <p className="text-xs font-medium text-gray-500 uppercase">Button 1</p>
                    <div className="space-y-2">
                      <Label>Text</Label>
                      <Input
                        value={settings.slider_btn1_text || ""}
                        onChange={(e) => updateSetting("slider_btn1_text", e.target.value)}
                        placeholder="e.g. Explore Now"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>URL</Label>
                      <Input
                        value={settings.slider_btn1_url || ""}
                        onChange={(e) => updateSetting("slider_btn1_url", e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                  {/* Button 2 */}
                  <div className="space-y-2 p-3 border border-gray-200 rounded-lg">
                    <p className="text-xs font-medium text-gray-500 uppercase">Button 2</p>
                    <div className="space-y-2">
                      <Label>Text</Label>
                      <Input
                        value={settings.slider_btn2_text || ""}
                        onChange={(e) => updateSetting("slider_btn2_text", e.target.value)}
                        placeholder="e.g. View Packages"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>URL</Label>
                      <Input
                        value={settings.slider_btn2_url || ""}
                        onChange={(e) => updateSetting("slider_btn2_url", e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="font-medium">Feature Items</Label>
                  <Button variant="outline" size="sm" onClick={addSliderItem}>
                    Add Item
                  </Button>
                </div>
                {sliderItems.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-6 border border-dashed border-gray-200 rounded-lg">
                    No items added yet. Click "Add Item" to create feature items.
                  </p>
                )}
                <div className="space-y-3">
                  {sliderItems.map((item: Record<string, string>, idx: number) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-500">Item {idx + 1}</span>
                        <button
                          onClick={() => removeSliderItem(idx)}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">Title</Label>
                          <Input
                            value={item.title || ""}
                            onChange={(e) => updateSliderItem(idx, "title", e.target.value)}
                            placeholder="Item title"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Icon</Label>
                          <Input
                            value={item.icon || ""}
                            onChange={(e) => updateSliderItem(idx, "icon", e.target.value)}
                            placeholder="e.g. Mountain, Compass"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Description</Label>
                          <Input
                            value={item.description || ""}
                            onChange={(e) => updateSliderItem(idx, "description", e.target.value)}
                            placeholder="Short description"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={() => handleSave("slider")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save Slider Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Associations */}
        <TabsContent value="associations">
          <Card>
            <CardHeader>
              <CardTitle>Associations</CardTitle>
              <CardDescription>Manage partner/brand association logos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {(() => {
                const items = JSON.parse(settings.associations || "[]") as Array<{ image: string; name: string; sort_order: string }>;
                return (
                  <>
                    {items.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-8 border border-dashed border-gray-200 rounded-lg">
                        No associations added yet.
                      </p>
                    )}
                    <div className="space-y-3">
                      {items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                          <div className="h-14 w-20 bg-gray-50 border border-gray-200 rounded flex items-center justify-center overflow-hidden shrink-0">
                            {item.image ? (
                              <img src={item.image} alt={item.name} className="h-full w-full object-contain p-1" />
                            ) : (
                              <span className="text-xs text-gray-400">No img</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <Input
                              value={item.name}
                              onChange={(e) => {
                                const arr = JSON.parse(settings.associations || "[]");
                                arr[idx] = { ...arr[idx], name: e.target.value };
                                setSettings({ ...settings, associations: JSON.stringify(arr) });
                              }}
                              placeholder="Association name"
                              className="mb-2"
                            />
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setAssociationPickerIdx(idx)}
                              >
                                <FolderOpen className="h-4 w-4 mr-1" /> {item.image ? "Change Image" : "Choose Image"}
                              </Button>
                              {item.image && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-500 hover:text-red-600"
                                  onClick={() => {
                                    const arr = JSON.parse(settings.associations || "[]");
                                    arr[idx] = { ...arr[idx], image: "" };
                                    setSettings({ ...settings, associations: JSON.stringify(arr) });
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-center gap-2 shrink-0">
                            <div className="space-y-1">
                              <Label className="text-[10px] text-gray-500">Order</Label>
                              <Input
                                type="number"
                                value={item.sort_order}
                                onChange={(e) => {
                                  const arr = JSON.parse(settings.associations || "[]");
                                  arr[idx] = { ...arr[idx], sort_order: e.target.value };
                                  setSettings({ ...settings, associations: JSON.stringify(arr) });
                                }}
                                className="w-16 text-center"
                                min={0}
                              />
                            </div>
                            <button
                              onClick={() => {
                                const arr = JSON.parse(settings.associations || "[]");
                                arr.splice(idx, 1);
                                setSettings({ ...settings, associations: JSON.stringify(arr) });
                              }}
                              className="text-gray-400 hover:text-red-600 p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const arr = JSON.parse(settings.associations || "[]");
                        arr.push({ image: "", name: "", sort_order: String(arr.length) });
                        setSettings({ ...settings, associations: JSON.stringify(arr) });
                      }}
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add Association
                    </Button>
                  </>
                );
              })()}
              <Button onClick={() => handleSave("associations")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save Associations
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Media Picker Modal for Associations */}
      <FilePicker
        open={associationPickerIdx !== null}
        onOpenChange={(open) => {
          if (!open) setAssociationPickerIdx(null);
        }}
        onSelect={(url) => {
          if (associationPickerIdx !== null) {
            const arr = JSON.parse(settings.associations || "[]");
            if (arr[associationPickerIdx]) {
              arr[associationPickerIdx] = { ...arr[associationPickerIdx], image: url };
              setSettings({ ...settings, associations: JSON.stringify(arr) });
            }
            setAssociationPickerIdx(null);
          }
        }}
        title="Select Association Logo"
      />
    </div>
  );
}
