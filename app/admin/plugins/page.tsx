"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Plugin {
  id: number;
  name: string;
  slug: string;
  settings: Record<string, unknown> | null;
  is_active: boolean;
}

/* ── Real plugin logos (SVG data URIs) ── */
const pluginLogos: Record<string, string> = {
  google_analytics: "https://cdn.simpleicons.org/googleanalytics/4285F4",
  google_maps: "https://cdn.simpleicons.org/googlemaps/4285F4",
  stripe: "https://cdn.simpleicons.org/stripe/635BFF",
  paypal: "https://cdn.simpleicons.org/paypal/003087",
  mailchimp: "https://cdn.simpleicons.org/mailchimp/FFE01B",
  sendgrid: "https://cdn.simpleicons.org/sendgrid/1A82E2",
  facebook: "https://cdn.simpleicons.org/facebook/1877F2",
  twitter: "https://cdn.simpleicons.org/twitter/1DA1F2",
  instagram: "https://cdn.simpleicons.org/instagram/E4405F",
  youtube: "https://cdn.simpleicons.org/youtube/FF0000",
  linkedin: "https://cdn.simpleicons.org/linkedin/0A66C2",
  tiktok: "https://cdn.simpleicons.org/tiktok/000000",
  recaptcha: "https://cdn.simpleicons.org/googlerecaptcha/4285F4",
  firebase: "https://cdn.simpleicons.org/firebase/FFCA28",
  cloudinary: "https://cdn.simpleicons.org/cloudinary/4285F4",
  algolia: "https://cdn.simpleicons.org/algolia/003DFF",
  slack: "https://cdn.simpleicons.org/slack/4A154B",
  whatsapp: "https://cdn.simpleicons.org/whatsapp/25D366",
  smtp: "https://cdn.simpleicons.org/maildotru/EA4335",
  s3: "https://cdn.simpleicons.org/amazons3/FF9900",
};

function getPluginLogo(slug: string, name: string): string {
  const key = Object.keys(pluginLogos).find((k) =>
    slug.toLowerCase().includes(k) || name.toLowerCase().includes(k)
  );
  if (key) return pluginLogos[key];
  const initial = name.charAt(0).toUpperCase();
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initial)}&background=136ca7&color=fff&size=128&rounded=true`;
}

/* ── Social Links Settings Modal ── */
interface SocialLink {
  platform: string;
  url: string;
}

function SocialLinksModal({
  open,
  onOpenChange,
  plugin,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  plugin: Plugin;
  onSave: () => void;
}) {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [pluginName, setPluginName] = useState("");
  const [newPlatform, setNewPlatform] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && plugin?.id) {
      setIsLoading(true);
      api.get<Plugin>(`/admin/plugins/${plugin.id}`).then((res) => {
        setLinks((res.data.settings?.social_links as SocialLink[]) || []);
        setPluginName(res.data.name);
      }).finally(() => setIsLoading(false));
      setNewPlatform("");
      setNewUrl("");
    }
  }, [open, plugin]);

  const platformIcons: Record<string, string> = {
    facebook: "https://cdn.simpleicons.org/facebook/1877F2",
    twitter: "https://cdn.simpleicons.org/twitter/1DA1F2",
    instagram: "https://cdn.simpleicons.org/instagram/E4405F",
    youtube: "https://cdn.simpleicons.org/youtube/FF0000",
    linkedin: "https://cdn.simpleicons.org/linkedin/0A66C2",
    tiktok: "https://cdn.simpleicons.org/tiktok/000000",
    pinterest: "https://cdn.simpleicons.org/pinterest/BD081C",
    whatsapp: "https://cdn.simpleicons.org/whatsapp/25D366",
    telegram: "https://cdn.simpleicons.org/telegram/26A5E4",
    snapchat: "https://cdn.simpleicons.org/snapchat/FFFC00",
  };

  function extractUsername(platform: string, input: string): string {
    try {
      const url = new URL(input);
      const parts = url.pathname.split("/").filter(Boolean);
      return parts[parts.length - 1] || input;
    } catch {
      return input.replace(/^@/, "");
    }
  }

  function getFullUrl(platform: string, username: string): string {
    const domains: Record<string, string> = {
      facebook: "https://facebook.com",
      twitter: "https://x.com",
      instagram: "https://instagram.com",
      youtube: "https://youtube.com/@",
      linkedin: "https://linkedin.com/in",
      tiktok: "https://tiktok.com/@",
      pinterest: "https://pinterest.com",
      whatsapp: "https://wa.me",
      telegram: "https://t.me",
      snapchat: "https://snapchat.com/add",
    };
    const base = domains[platform] || `https://${platform}.com`;
    const clean = username.replace(/^@/, "");
    return `${base}/${clean}`;
  }

  const addLink = () => {
    if (!newPlatform.trim()) { toast.error("Platform is required"); return; }
    if (!newUrl.trim()) { toast.error("URL or username is required"); return; }
    const platform = newPlatform.toLowerCase().trim();
    const existing = links.find((l) => l.platform === platform);
    if (existing) { toast.error("Platform already exists"); return; }
    const username = extractUsername(platform, newUrl.trim());
    const fullUrl = getFullUrl(platform, username);
    setLinks([...links, { platform, url: fullUrl }]);
    setNewPlatform("");
    setNewUrl("");
  };

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!plugin?.id) return;
    setIsSaving(true);
    try {
      const current = await api.get<Plugin>(`/admin/plugins/${plugin.id}`);
      const currentSettings = current.data.settings || {};
      await api.put(`/admin/plugins/${plugin.slug}/settings`, {
        settings: { ...currentSettings, social_links: links },
      });
      toast.success("Social links saved");
      onSave();
      onOpenChange(false);
    } catch {
      toast.error("Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Social Links{pluginName ? ` - ${pluginName}` : ""}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
          </div>
        ) : (
        <>

        {/* Existing links */}
        <div className="space-y-2">
          {links.map((link, idx) => (
            <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded-[2px]">
              <img
                src={platformIcons[link.platform] || `https://ui-avatars.com/api/?name=${link.platform.charAt(0).toUpperCase()}&background=e2e8f0&size=24&rounded=true`}
                alt={link.platform}
                className="h-5 w-5 object-contain"
              />
              <span className="text-sm font-medium capitalize w-24 shrink-0">{link.platform}</span>
              <span className="text-xs text-gray-500 truncate flex-1">{link.url}</span>
              <button onClick={() => removeLink(idx)} className="text-gray-400 hover:text-red-600 shrink-0">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {links.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">No social links added yet.</p>
          )}
        </div>

        {/* Add new */}
        <div className="border-t border-gray-200 pt-4 space-y-3">
          <p className="text-sm font-medium text-gray-700">Add Social Link</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1">
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                className="flex h-9 w-full rounded-[2px] border border-gray-200 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[#136ca7]"
              >
                <option value="">Platform</option>
                {Object.keys(platformIcons)
                  .filter((p) => !links.find((l) => l.platform === p))
                  .map((p) => (
                    <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
              </select>
            </div>
            <div className="col-span-2">
              <Input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Username or full URL"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLink(); } }}
              />
            </div>
          </div>
          <Button size="sm" onClick={addLink} disabled={!newPlatform || !newUrl}>Add</Button>
        </div>
        </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Links"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Generic Plugin Settings Modal ── */
function PluginSettingsModal({
  open,
  onOpenChange,
  pluginId,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  pluginId: number;
  onSave: () => void;
}) {
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [pluginName, setPluginName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && pluginId) {
      setIsLoading(true);
      api.get<Plugin>(`/admin/plugins/${pluginId}`).then((res) => {
        setPluginName(res.data.name);
        const s = res.data.settings || {};
        setSettings(s as Record<string, unknown>);
      }).finally(() => setIsLoading(false));
    }
  }, [open, pluginId]);

  const handleSave = async () => {
    if (!pluginId) return;
    setIsSaving(true);
    try {
      const parsed: Record<string, unknown> = {};
      Object.entries(settings).forEach(([k, v]) => {
        if (typeof v === "boolean") {
          parsed[k] = v;
        } else if (typeof v === "string") {
          if (v === "true") parsed[k] = true;
          else if (v === "false") parsed[k] = false;
          else {
            try { parsed[k] = JSON.parse(v); } catch { parsed[k] = v; }
          }
        } else {
          parsed[k] = v;
        }
      });
      await api.put(`/admin/plugins/${pluginId}/settings`, { settings: parsed });
      toast.success("Settings saved");
      onSave();
      onOpenChange(false);
    } catch {
      toast.error("Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const fieldLabels: Record<string, string> = {
    tracking_id: "Tracking ID (e.g. G-XXXXXXXXXX)",
    verification_code: "HTML Tag Verification Code / Content",
    enabled: "Enable Integration",
    debug: "Debug Mode",
    api_key: "API Key",
    secret_key: "Secret Key",
    access_token: "Access Token",
    webhook_url: "Webhook URL",
    site_key: "Site Key",
    project_id: "Project ID",
    bucket_name: "Bucket Name",
    region: "Region",
    from_email: "From Email",
    from_name: "From Name",
    port: "Port",
    host: "Host",
    username: "Username",
    password: "Password",
  };

  const isBooleanField = (key: string, value: unknown): boolean => {
    if (typeof value === "boolean") return true;
    if (value === "true" || value === "false") return true;
    if (key === "enabled" || key === "debug" || key.startsWith("is_") || key.endsWith("_enabled")) return true;
    return false;
  };

  const getBooleanValue = (value: unknown): boolean => {
    if (typeof value === "boolean") return value;
    if (value === "true" || value === "1" || value === 1) return true;
    return false;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure {pluginName || "Plugin"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
            </div>
          ) : Object.keys(settings).length === 0 ? (
            <div className="text-center py-8">
              <Settings className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No settings configured yet.</p>
              <p className="text-xs text-gray-400 mt-1">Add settings keys below.</p>
            </div>
          ) : (
            Object.entries(settings).map(([key, value]) => {
              const labelText = fieldLabels[key] || key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
              
              if (isBooleanField(key, value)) {
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3.5 border border-gray-200 rounded-[2px] bg-gray-50/60 hover:bg-gray-50 transition-colors"
                  >
                    <div className="space-y-0.5 pr-4">
                      <Label htmlFor={`switch-${key}`} className="text-sm font-medium text-gray-900 cursor-pointer">
                        {labelText}
                      </Label>
                      <p className="text-xs text-gray-500">
                        {key === "enabled"
                          ? `Activate or deactivate ${pluginName || "this plugin"} tracking/features`
                          : `Toggle ${labelText.toLowerCase()}`}
                      </p>
                    </div>
                    <Switch
                      id={`switch-${key}`}
                      checked={getBooleanValue(value)}
                      onCheckedChange={(checked) => setSettings({ ...settings, [key]: checked })}
                    />
                  </div>
                );
              }

              const strVal = String(value ?? "");

              return (
                <div key={key} className="space-y-1.5">
                  <Label className="text-sm font-medium text-gray-800">
                    {labelText}
                  </Label>
                  {strVal.length > 80 || key.includes("body") || key.includes("description") || key.includes("code") ? (
                    <Textarea
                      value={strVal}
                      onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                      placeholder={`Enter ${labelText}`}
                      rows={3}
                    />
                  ) : (
                    <Input
                      value={strVal}
                      onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                      placeholder={`Enter ${labelText}`}
                    />
                  )}
                </div>
              );
            })
          )}

          {/* Add new setting */}
          <div className="border-t border-gray-200 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Custom Settings</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const key = prompt("Enter setting key name (e.g. custom_token):");
                  if (key && settings[key] === undefined) {
                    setSettings({ ...settings, [key.trim()]: "" });
                  }
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Field
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSaving || isLoading}>
            {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Main Plugins Page ── */
export default function PluginsPage() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<Plugin | null>(null);
  const [configPlugin, setConfigPlugin] = useState<Plugin | null>(null);
  const [socialPlugin, setSocialPlugin] = useState<Plugin | null>(null);
  const [form, setForm] = useState({ name: "" });

  const fetchPlugins = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<Plugin[]>("/admin/plugins", { per_page: 50 });
      setPlugins(response.data);
    } catch {
      toast.error("Failed to load plugins");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchPlugins(); }, [fetchPlugins]);

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    try {
      await api.post("/admin/plugins", { name: form.name });
      toast.success("Plugin created");
      setAddModalOpen(false);
      fetchPlugins();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to create plugin");
    }
  };

  const handleToggle = async (plugin: Plugin) => {
    try {
      await api.put(`/admin/plugins/${plugin.id}`, { is_active: !plugin.is_active });
      setPlugins((prev) => prev.map((p) => p.id === plugin.id ? { ...p, is_active: !p.is_active } : p));
      toast.success(`${plugin.name} ${!plugin.is_active ? "enabled" : "disabled"}`);
    } catch {
      toast.error("Failed to update plugin");
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await api.delete(`/admin/plugins/${deleteItem.id}`);
      toast.success("Plugin deleted");
      setDeleteItem(null);
      fetchPlugins();
    } catch {
      toast.error("Failed to delete plugin");
    }
  };

  const handleSettingsSave = () => fetchPlugins();

  const isSocialPlugin = (p: Plugin) =>
    p.slug.includes("social") || p.name.toLowerCase().includes("social");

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
          <h1 className="text-2xl font-bold text-gray-900">Plugins</h1>
          <p className="text-gray-500 mt-1">Manage installed plugins</p>
        </div>
        <Button onClick={() => { setForm({ name: "" }); setAddModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Plugin
        </Button>
      </div>

      {plugins.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Settings className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No plugins installed</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {plugins.map((plugin) => {
            const logoUrl = getPluginLogo(plugin.slug, plugin.name);
            return (
              <Card key={plugin.id} className="group hover:bg-gray-50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-14 w-14 rounded-[2px] overflow-hidden bg-gray-50 border border-gray-100 flex items-center justify-center">
                      <img
                        src={logoUrl}
                        alt={plugin.name}
                        className="h-10 w-10 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${plugin.name.charAt(0)}&background=136ca7&color=fff&size=80&rounded=true`;
                        }}
                      />
                    </div>
                    <Switch checked={plugin.is_active} onCheckedChange={() => handleToggle(plugin)} />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{plugin.name}</h3>
                  <p className="text-sm text-gray-500 mb-2 capitalize">{plugin.slug.replace(/-/g, " ")}</p>

                  {/* Show configured social links */}
                  {isSocialPlugin(plugin) && (plugin.settings?.social_links as SocialLink[] | undefined)?.length ? (
                    <div className="mb-3 space-y-1.5">
                      {(plugin.settings?.social_links as SocialLink[]).map((link, idx) => {
                        const platformIcons: Record<string, string> = {
                          facebook: "https://cdn.simpleicons.org/facebook/1877F2",
                          twitter: "https://cdn.simpleicons.org/twitter/1DA1F2",
                          instagram: "https://cdn.simpleicons.org/instagram/E4405F",
                          youtube: "https://cdn.simpleicons.org/youtube/FF0000",
                          linkedin: "https://cdn.simpleicons.org/linkedin/0A66C2",
                          tiktok: "https://cdn.simpleicons.org/tiktok/000000",
                          pinterest: "https://cdn.simpleicons.org/pinterest/BD081C",
                          whatsapp: "https://cdn.simpleicons.org/whatsapp/25D366",
                          telegram: "https://cdn.simpleicons.org/telegram/26A5E4",
                          snapchat: "https://cdn.simpleicons.org/snapchat/FFFC00",
                        };
                        const icon = platformIcons[link.platform] || `https://ui-avatars.com/api/?name=${link.platform.charAt(0).toUpperCase()}&background=e2e8f0&size=20&rounded=true`;
                        const username = link.url.split("/").filter(Boolean).pop() || link.url;
                        return (
                          <div key={idx} className="flex items-center gap-2 text-xs bg-gray-50 rounded-[2px] px-2 py-1.5">
                            <img src={icon} alt={link.platform} className="h-4 w-4 object-contain shrink-0" />
                            <span className="text-gray-500 capitalize shrink-0">{link.platform}</span>
                            <span className="text-gray-400">/</span>
                            <span className="text-gray-900 font-medium truncate">{username}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : isSocialPlugin(plugin) ? (
                    <p className="text-xs text-gray-400 mb-3 italic">No social links configured</p>
                  ) : null}

                  <div className="flex items-center justify-between">
                    <Badge variant={plugin.is_active ? "success" : "secondary"}>
                      {plugin.is_active ? "Active" : "Inactive"}
                    </Badge>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => {
                          if (isSocialPlugin(plugin)) {
                            setSocialPlugin(plugin);
                          } else {
                            setConfigPlugin(plugin);
                          }
                        }}
                      >
                        <Settings className="h-3 w-3 mr-1" /> Configure
                      </Button>
                      <button
                        onClick={() => setDeleteItem(plugin)}
                        className="text-gray-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Plugin Modal */}
      <CrudModal open={addModalOpen} onOpenChange={setAddModalOpen} title="Add Plugin" onSubmit={handleCreate}>
        <div className="space-y-2">
          <Label>Plugin Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ name: e.target.value })} placeholder="Plugin name" />
        </div>
      </CrudModal>

      {/* Generic Settings Modal */}
      {configPlugin && (
        <PluginSettingsModal
          open={!!configPlugin}
          onOpenChange={(o) => !o && setConfigPlugin(null)}
          pluginId={configPlugin.id}
          onSave={handleSettingsSave}
        />
      )}

      {/* Social Links Modal */}
      {socialPlugin && (
        <SocialLinksModal
          open={!!socialPlugin}
          onOpenChange={(o) => !o && setSocialPlugin(null)}
          plugin={socialPlugin}
          onSave={handleSettingsSave}
        />
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Remove Plugin"
        description={`Are you sure you want to remove "${deleteItem?.name}"?`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
