"use client";

import { useState, useEffect } from "react";
import { useCrud } from "@/hooks/use-crud";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface Slider {
  id: number;
  title: string;
  subtitle: string | null;
  image: string;
  link: string | null;
  button_text: string | null;
  is_active: boolean;
  sort_order: number;
}

export default function SlidersPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Slider>({ endpoint: "/admin/sliders" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Slider | null>(null);
  const [deleteItem, setDeleteItem] = useState<Slider | null>(null);
  const [form, setForm] = useState({ title: "", subtitle: "", link: "", button_text: "", is_active: true, sort_order: 0 });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (editingItem) {
      setForm({ title: editingItem.title, subtitle: editingItem.subtitle || "", link: editingItem.link || "", button_text: editingItem.button_text || "", is_active: editingItem.is_active, sort_order: editingItem.sort_order || 0 });
    } else {
      setForm({ title: "", subtitle: "", link: "", button_text: "", is_active: true, sort_order: 0 });
    }
    setImageFile(null);
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    if (!editingItem && !imageFile) { toast.error("Image is required"); return; }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (imageFile) fd.append("image", imageFile);
    const success = editingItem ? await update(editingItem.id, fd) : await create(fd);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sliders</h1>
          <p className="text-gray-500 mt-1">Manage homepage sliders</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Slider
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "title", label: "Title", render: (i: Slider) => <span className="font-medium text-gray-900">{i.title}</span> },
          { key: "button_text", label: "Button Text", render: (i: Slider) => i.button_text || "-" },
          { key: "is_active", label: "Status", render: (i: Slider) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
          { key: "sort_order", label: "Order" },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search sliders..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit Slider" : "Add Slider"} onSubmit={handleSubmit} isLoading={isSubmitting}>
        <div className="space-y-2">
          <Label>Title *</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Slider title" />
        </div>
        <div className="space-y-2">
          <Label>Subtitle</Label>
          <Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Slider subtitle" />
        </div>
        <div className="space-y-2">
          <Label>Image {!editingItem && "*"}</Label>
          <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        </div>
        <div className="space-y-2">
          <Label>Link</Label>
          <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
        </div>
        <div className="space-y-2">
          <Label>Button Text</Label>
          <Input value={form.button_text} onChange={(e) => setForm({ ...form, button_text: e.target.value })} placeholder="e.g. Explore Now" />
        </div>
        <div className="space-y-2">
          <Label>Sort Order</Label>
          <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Active</Label>
          <Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Slider"
        description={`Are you sure you want to delete "${deleteItem?.title}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
