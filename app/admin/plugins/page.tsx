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
  Puzzle, Settings, Plus, ExternalLink,
  Globe, CreditCard, Mail, BarChart3, Map, MessageSquare,
  Shield, Search, Bell, Image, FileText, Users,
  Zap, Database, Cloud, Code
} from "lucide-react";
import { toast } from "sonner";

interface Plugin {
  id: number;
  name: string;
  slug: string;
  settings: Record<string, unknown> | null;
  is_active: boolean;
}

const pluginLogos: Record<string, React.ComponentType<{ className?: string }>> = {
  googleMaps: Globe,
  stripe: CreditCard,
  sendgrid: Mail,
  analytics: BarChart3,
  maps: Map,
  chat: MessageSquare,
  recaptcha: Shield,
  seo: Search,
  firebase: Bell,
  cloudinary: Image,
  firebaseStorage: FileText,
  social: Users,
  payment: CreditCard,
  email: Mail,
  cache: Database,
  cdn: Cloud,
  api: Code,
  default: Puzzle,
};

function getPluginIcon(slug: string) {
  const key = Object.keys(pluginLogos).find((k) => slug.toLowerCase().includes(k.toLowerCase()));
  return pluginLogos[key || "default"] || Puzzle;
}

export default function PluginsPage() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<Plugin | null>(null);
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
      setModalOpen(false);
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
        <Button onClick={() => { setForm({ name: "" }); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Plugin
        </Button>
      </div>

      {plugins.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Puzzle className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No plugins installed</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {plugins.map((plugin) => {
            const Icon = getPluginIcon(plugin.slug);
            return (
              <Card key={plugin.id} className="group hover:bg-gray-50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-[2px] bg-[#136ca7]/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-[#136ca7]" />
                    </div>
                    <Switch checked={plugin.is_active} onCheckedChange={() => handleToggle(plugin)} />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{plugin.name}</h3>
                  <p className="text-sm text-gray-500 mb-3 capitalize">{plugin.slug.replace(/-/g, " ")}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={plugin.is_active ? "success" : "secondary"}>
                      {plugin.is_active ? "Active" : "Inactive"}
                    </Badge>
                    <button
                      onClick={() => setDeleteItem(plugin)}
                      className="text-xs text-red-600 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      Remove
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title="Add Plugin" onSubmit={handleCreate}>
        <div className="space-y-2">
          <Label>Plugin Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ name: e.target.value })} placeholder="Plugin name" />
        </div>
      </CrudModal>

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
