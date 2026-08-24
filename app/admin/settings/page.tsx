"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Save, Settings, Globe, Mail, Palette, FileText } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const response = await api.get<Record<string, string>>("/admin/settings");
      setSettings(response.data);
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
          <TabsTrigger value="appearance" className="gap-1.5">
            <Palette className="h-3.5 w-3.5" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="social" className="gap-1.5">
            <FileText className="h-3.5 w-3.5" /> Social
          </TabsTrigger>
        </TabsList>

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
                <Label>Site Logo URL</Label>
                <Input value={settings.site_logo || ""} onChange={(e) => updateSetting("site_logo", e.target.value)} placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <Label>Favicon URL</Label>
                <Input value={settings.site_favicon || ""} onChange={(e) => updateSetting("site_favicon", e.target.value)} placeholder="https://..." />
              </div>
              <Button onClick={() => handleSave("general")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save General
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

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
              <Button onClick={() => handleSave("seo")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save SEO
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance Settings</CardTitle>
              <CardDescription>Customize site appearance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Primary Color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={settings.primary_color || "#136ca7"}
                    onChange={(e) => updateSetting("primary_color", e.target.value)}
                    className="h-9 w-9 rounded-[2px] border border-gray-200 cursor-pointer"
                  />
                  <Input value={settings.primary_color || "#136ca7"} onChange={(e) => updateSetting("primary_color", e.target.value)} className="w-32" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Footer Text</Label>
                <Textarea value={settings.footer_text || ""} onChange={(e) => updateSetting("footer_text", e.target.value)} placeholder="Footer content" rows={3} />
              </div>
              <Button onClick={() => handleSave("appearance")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save Appearance
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
              <CardDescription>Manage social media profile links</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {["facebook", "twitter", "instagram", "linkedin", "youtube", "tiktok"].map((platform) => (
                <div key={platform} className="space-y-2">
                  <Label className="capitalize">{platform}</Label>
                  <Input
                    value={settings[`${platform}_url`] || ""}
                    onChange={(e) => updateSetting(`${platform}_url`, e.target.value)}
                    placeholder={`https://${platform}.com/...`}
                  />
                </div>
              ))}
              <Button onClick={() => handleSave("social")} disabled={isSaving}>
                <Save className="h-4 w-4 mr-1" /> Save Social
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
