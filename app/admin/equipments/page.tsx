"use client";

import { useState, useEffect } from "react";
import { useCrud } from "@/hooks/use-crud";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUpload } from "@/components/admin/image-upload";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, ListPlus, ChevronRight, Layers, FileText } from "lucide-react";
import { toast } from "sonner";

interface Equipment {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  is_active: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
}

export function parseEquipmentBullets(description?: string | null): string[] {
  if (!description) return [];
  const trimmed = description.trim();
  if (!trimmed) return [];

  // 1. Try JSON parse
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // ignore
    }
  }

  // 2. Try HTML list items <li>...</li>
  if (trimmed.includes("<li")) {
    const matches = trimmed.match(/<li[^>]*>(.*?)<\/li>/gi);
    if (matches && matches.length > 0) {
      return matches
        .map((m) => m.replace(/<[^>]*>/g, "").trim())
        .filter(Boolean);
    }
  }

  // 3. Try splitting by newlines or bullet symbols
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.replace(/^[•\-\*]\s*/, "").trim())
    .filter(Boolean);

  if (lines.length > 0) {
    return lines;
  }

  return [trimmed];
}

export default function EquipmentsPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Equipment>({ endpoint: "/admin/equipments" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [deleteItem, setDeleteItem] = useState<Equipment | null>(null);

  // Form State
  const [form, setForm] = useState({
    name: "",
    bullets: [""] as string[],
    is_active: true,
    sort_order: 0,
    image: null as string | null,
    seo_title: "",
    seo_description: "",
    seo_keywords: "",
  });

  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState("");

  useEffect(() => {
    if (editingItem) {
      const parsedBullets = parseEquipmentBullets(editingItem.description);
      setForm({
        name: editingItem.name,
        bullets: parsedBullets.length > 0 ? parsedBullets : [""],
        is_active: editingItem.is_active,
        sort_order: editingItem.sort_order || 0,
        image: editingItem.image || null,
        seo_title: editingItem.seo_title || "",
        seo_description: editingItem.seo_description || "",
        seo_keywords: editingItem.seo_keywords || "",
      });
      setBulkText(parsedBullets.join("\n"));
      setBulkMode(false);
    } else {
      setForm({
        name: "",
        bullets: [""],
        is_active: true,
        sort_order: 0,
        image: null,
        seo_title: "",
        seo_description: "",
        seo_keywords: "",
      });
      setBulkText("");
      setBulkMode(false);
    }
  }, [editingItem]);

  // Bullet handlers
  const handleAddBullet = () => {
    setForm((prev) => ({
      ...prev,
      bullets: [...prev.bullets, ""],
    }));
  };

  const handleUpdateBullet = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.bullets];
      next[index] = value;
      return { ...prev, bullets: next };
    });
  };

  const handleRemoveBullet = (index: number) => {
    setForm((prev) => {
      const next = prev.bullets.filter((_, i) => i !== index);
      return { ...prev, bullets: next.length > 0 ? next : [""] };
    });
  };

  const handleApplyBulkText = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.replace(/^[•\-\*]\s*/, "").trim())
      .filter(Boolean);

    setForm((prev) => ({
      ...prev,
      bullets: lines.length > 0 ? lines : [""],
    }));
    setBulkMode(false);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    const cleanBullets = form.bullets
      .map((b) => b.trim())
      .filter(Boolean);

    if (cleanBullets.length === 0) {
      toast.error("Please add at least one equipment bullet item");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: JSON.stringify(cleanBullets),
      is_active: form.is_active,
      sort_order: form.sort_order,
      image: form.image,
      seo_title: form.seo_title,
      seo_description: form.seo_description,
      seo_keywords: form.seo_keywords,
    };

    const success = editingItem
      ? await update(editingItem.id, payload)
      : await create(payload);

    if (success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipments &amp; Packing List</h1>
          <p className="text-gray-500 mt-1">
            Manage equipment categories and their bullet point items
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1" /> Add Equipment Category
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          {
            key: "name",
            label: "Category & Items",
            render: (i: Equipment) => {
              const bullets = parseEquipmentBullets(i.description);
              return (
                <div className="flex items-start gap-3 py-1">
                  {i.image ? (
                    <img
                      src={i.image}
                      alt={i.name}
                      className="h-10 w-10 rounded-lg object-cover shrink-0 border border-gray-200"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg bg-blue-50 text-[#00456C] flex items-center justify-center shrink-0 border border-blue-100">
                      <Layers className="h-5 w-5" />
                    </div>
                  )}
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 text-sm">{i.name}</span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-[#00456C] border border-blue-100">
                        {bullets.length} {bullets.length === 1 ? "bullet" : "bullets"}
                      </span>
                    </div>

                    {bullets.length > 0 && (
                      <div className="space-y-0.5 max-w-md">
                        {bullets.slice(0, 2).map((bullet, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-1.5 text-xs text-gray-600 truncate"
                          >
                            <ChevronRight className="w-3 h-3 text-[#0066FF] shrink-0" />
                            <span className="truncate">{bullet}</span>
                          </div>
                        ))}
                        {bullets.length > 2 && (
                          <span className="text-[11px] text-gray-400 pl-4.5 block">
                            +{bullets.length - 2} more items...
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            },
          },
          {
            key: "is_active",
            label: "Status",
            render: (i: Equipment) => (
              <Badge variant={i.is_active ? "success" : "secondary"}>
                {i.is_active ? "Active" : "Inactive"}
              </Badge>
            ),
          },
          { key: "sort_order", label: "Order" },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search equipments..."
        onEdit={(i) => {
          setEditingItem(i);
          setModalOpen(true);
        }}
        onDelete={setDeleteItem}
      />

      <CrudModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? "Edit Equipment Category" : "Add Equipment Category"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        width="max-w-2xl"
      >
        <Tabs defaultValue="info">
          <TabsList>
            <TabsTrigger value="info">Packing Items &amp; Info</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="space-y-5 mt-4">
            {/* Category Name */}
            <div className="space-y-2">
              <Label>Category / Group Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. General, Upper Body, Lower Body, Footwear, Medical Kit"
              />
              <p className="text-[11px] text-gray-400">
                This appears as the section title on the trip packing list.
              </p>
            </div>

            {/* Bullets List Section */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-semibold text-gray-900">
                    Equipment Bullet Items *
                  </Label>
                  <p className="text-[11px] text-gray-500">
                    Each item will be rendered with a blue bullet icon on the trip page.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!bulkMode) {
                      setBulkText(form.bullets.filter(Boolean).join("\n"));
                    }
                    setBulkMode(!bulkMode);
                  }}
                  className="text-xs gap-1 h-7 px-2.5"
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  {bulkMode ? "Switch to Item List" : "Paste Multi-line"}
                </Button>
              </div>

              {bulkMode ? (
                <div className="space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
                  <Label className="text-xs text-gray-600">
                    Paste one item per line (e.g. from packing checklist):
                  </Label>
                  <Textarea
                    rows={6}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder={`Four-season (zero degree) sleeping bag\nSleeping bag liner\nPuffy down jacket\nDaypack (35-45 liters recommended) with rain cover`}
                    className="font-mono text-xs bg-white"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleApplyBulkText}
                      className="text-xs bg-[#136ca7] text-white"
                    >
                      Apply Lines as Bullets
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {form.bullets.map((bullet, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-50 text-[#0066FF] border border-blue-200 flex items-center justify-center shrink-0 text-xs font-semibold">
                        {idx + 1}
                      </div>
                      <Input
                        value={bullet}
                        onChange={(e) => handleUpdateBullet(idx, e.target.value)}
                        placeholder="e.g. Four-season sleeping bag (We have rental sleeping bags available for USD 35)"
                        className="flex-1 text-sm"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddBullet();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveBullet(idx)}
                        disabled={form.bullets.length === 1 && !bullet}
                        className="text-gray-400 hover:text-red-600 h-8 w-8 shrink-0"
                        title="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddBullet}
                    className="w-full text-xs gap-1.5 border-dashed border-gray-300 text-gray-700 hover:text-[#00456C] hover:border-[#00456C] mt-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Another Item
                  </Button>
                </div>
              )}
            </div>

            {/* Image Upload */}
            <div className="pt-2 border-t border-gray-100">
              <ImageUpload
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                label="Category Icon / Image (Optional)"
              />
            </div>

            {/* Sort Order & Status */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 bg-gray-50/50">
                  <Label className="cursor-pointer">Active Status</Label>
                  <Switch
                    checked={form.is_active}
                    onCheckedChange={(c) => setForm({ ...form, is_active: c })}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="seo" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>SEO Title</Label>
              <Input
                value={form.seo_title}
                onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                placeholder="Meta title"
              />
            </div>
            <div className="space-y-2">
              <Label>SEO Description</Label>
              <Textarea
                value={form.seo_description}
                onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                placeholder="Meta description"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>SEO Keywords</Label>
              <Input
                value={form.seo_keywords}
                onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })}
                placeholder="keyword1, keyword2"
              />
            </div>
          </TabsContent>
        </Tabs>
      </CrudModal>

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Equipment Category"
        description={`Are you sure you want to delete "${deleteItem?.name}" and all its packing items?`}
        onConfirm={async () => {
          if (deleteItem) {
            const s = await remove(deleteItem.id);
            if (s) setDeleteItem(null);
          }
        }}
      />
    </div>
  );
}
