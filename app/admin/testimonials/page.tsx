"use client";

import { useState, useEffect } from "react";
import { useCrud } from "@/hooks/use-crud";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";

interface Testimonial {
  id: number;
  name: string;
  designation: string | null;
  rating: number;
  message: string;
  is_active: boolean;
  sort_order: number;
}

export default function TestimonialsPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Testimonial>({ endpoint: "/admin/testimonials" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [deleteItem, setDeleteItem] = useState<Testimonial | null>(null);
  const [form, setForm] = useState({ name: "", designation: "", rating: 5, message: "", is_active: true, sort_order: 0 });

  useEffect(() => {
    if (editingItem) {
      setForm({ name: editingItem.name, designation: editingItem.designation || "", rating: editingItem.rating, message: editingItem.message, is_active: editingItem.is_active, sort_order: editingItem.sort_order || 0 });
    } else {
      setForm({ name: "", designation: "", rating: 5, message: "", is_active: true, sort_order: 0 });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (!form.message.trim()) { toast.error("Message is required"); return; }
    const success = editingItem ? await update(editingItem.id, form) : await create(form);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Testimonials</h1>
          <p className="text-gray-500 mt-1">Manage customer testimonials</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Testimonial
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "name", label: "Name", render: (i: Testimonial) => <span className="font-medium text-gray-900">{i.name}</span> },
          { key: "designation", label: "Designation", render: (i: Testimonial) => i.designation || "-" },
          { key: "rating", label: "Rating", render: (i: Testimonial) => (
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className={`h-3.5 w-3.5 ${idx < i.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
              ))}
            </div>
          )},
          { key: "is_active", label: "Status", render: (i: Testimonial) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search testimonials..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit Testimonial" : "Add Testimonial"} onSubmit={handleSubmit} isLoading={isSubmitting}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Customer name" />
        </div>
        <div className="space-y-2">
          <Label>Designation</Label>
          <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Traveler" />
        </div>
        <div className="space-y-2">
          <Label>Rating (1-5) *</Label>
          <Input type="number" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: parseInt(e.target.value) || 5 })} />
        </div>
        <div className="space-y-2">
          <Label>Message *</Label>
          <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Testimonial message" rows={4} />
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

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Testimonial"
        description={`Are you sure you want to delete "${deleteItem?.name}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
