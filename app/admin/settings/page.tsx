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
import { Save, Settings, Globe, Mail, Image, Plus, Trash2, FolderOpen } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/admin/image-upload";
import { FilePicker } from "@/components/admin/file-picker";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [associationPickerIdx, setAssociationPickerIdx] = useState<number | null>(null);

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

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const handleSave = async (group?: string) => {
    setIsSaving(true);
    try {
      if (group) {
        await api.put(`/admin/settings/${group}`, { settings });
      } else {
        await api.put("/admin/settings", { settings });
      }
      toast.success("Settings saved");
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1">Manage your site settings</p>
        </div>
        <Button onClick={() => handleSave()} disabled={isSaving}>
          <Save className="h-4 w-4 mr-1" />
          {isSaving ? "Saving..." : "Save All"}
        </Button>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general" className="gap-1.5">
            <Settings className="h-3.5 w-3.5" /> General
          </TabsTrigger>
          <TabsTrigger value="contact" className="gap-1.5">
            <Mail className="h-3.5 w-3.5" /> Contact
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-1.5">
            <Globe className="h-3.5 w-3.5" /> SEO
          </TabsTrigger>
          <TabsTrigger value="slider" className="gap-1.5">
            <Image className="h-3.5 w-3.5" /> Slider
          </TabsTrigger>
          <TabsTrigger value="associations" className="gap-1.5">
            <Image className="h-3.5 w-3.5" /> Associations
          </TabsTrigger>
        </TabsList>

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

        {/* Slider */}
        <TabsContent value="slider">
          <Card>
            <CardHeader>
              <CardTitle>Slider Settings</CardTitle>
              <CardDescription>Configure the homepage slider / hero section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Enable Search Bar */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-[2px]">
                <div>
                  <Label className="font-medium">Enable Search Bar</Label>
                  <p className="text-xs text-gray-500 mt-0.5">Show search bar on the slider</p>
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
                  <div className="space-y-2 p-3 border border-gray-200 rounded-[2px]">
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
                  <div className="space-y-2 p-3 border border-gray-200 rounded-[2px]">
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
                  <p className="text-sm text-gray-500 text-center py-6 border border-dashed border-gray-200 rounded-[2px]">
                    No items added yet. Click "Add Item" to create feature items.
                  </p>
                )}
                <div className="space-y-3">
                  {sliderItems.map((item: Record<string, string>, idx: number) => (
                    <div key={idx} className="border border-gray-200 rounded-[2px] p-3 space-y-2">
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
                      <p className="text-sm text-gray-500 text-center py-8 border border-dashed border-gray-200 rounded-[2px]">
                        No associations added yet.
                      </p>
                    )}
                    <div className="space-y-3">
                      {items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 border border-gray-200 rounded-[2px]">
                          <div className="h-14 w-20 bg-gray-50 border border-gray-200 rounded-[2px] flex items-center justify-center overflow-hidden shrink-0">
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
