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
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface GroupSize {
  id: number;
  name: string;
  description: string | null;
  min_size: number;
  max_size: number;
  is_active: boolean;
  sort_order: number;
}

export default function GroupSizesPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<GroupSize>({ endpoint: "/admin/group-sizes" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GroupSize | null>(null);
  const [deleteItem, setDeleteItem] = useState<GroupSize | null>(null);
  const [form, setForm] = useState({ name: "", description: "", min_size: 1, max_size: 10, is_active: true, sort_order: 0 });

  useEffect(() => {
    if (editingItem) {
      setForm({ name: editingItem.name, description: editingItem.description || "", min_size: editingItem.min_size, max_size: editingItem.max_size, is_active: editingItem.is_active, sort_order: editingItem.sort_order || 0 });
    } else {
      setForm({ name: "", description: "", min_size: 1, max_size: 10, is_active: true, sort_order: 0 });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (form.max_size < form.min_size) { toast.error("Max size must be >= min size"); return; }
    const success = editingItem ? await update(editingItem.id, form) : await create(form);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Group Sizes</h1>
          <p className="text-gray-500 mt-1">Manage group size options</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Group Size
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "name", label: "Name", render: (i: GroupSize) => <span className="font-medium text-gray-900">{i.name}</span> },
          { key: "min_size", label: "Min", render: (i: GroupSize) => <span>{i.min_size}</span> },
          { key: "max_size", label: "Max", render: (i: GroupSize) => <span>{i.max_size}</span> },
          { key: "is_active", label: "Status", render: (i: GroupSize) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search group sizes..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit Group Size" : "Add Group Size"} onSubmit={handleSubmit} isLoading={isSubmitting}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Group size name" />
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Min Size *</Label>
            <Input type="number" value={form.min_size} onChange={(e) => setForm({ ...form, min_size: parseInt(e.target.value) || 1 })} />
          </div>
          <div className="space-y-2">
            <Label>Max Size *</Label>
            <Input type="number" value={form.max_size} onChange={(e) => setForm({ ...form, max_size: parseInt(e.target.value) || 1 })} />
          </div>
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

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Group Size"
        description={`Are you sure you want to delete "${deleteItem?.name}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
