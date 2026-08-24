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
import { Plus, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface MenuItem {
  id: number;
  label: string;
  url: string | null;
  is_active: boolean;
  children?: MenuItem[];
}

interface Menu {
  id: number;
  name: string;
  slug: string;
  location: string | null;
  is_active: boolean;
  items?: MenuItem[];
}

export default function MenusPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Menu>({ endpoint: "/admin/menus" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Menu | null>(null);
  const [deleteItem, setDeleteItem] = useState<Menu | null>(null);
  const [form, setForm] = useState({ name: "", location: "", is_active: true });

  useEffect(() => {
    if (editingItem) {
      setForm({ name: editingItem.name, location: editingItem.location || "", is_active: editingItem.is_active });
    } else {
      setForm({ name: "", location: "", is_active: true });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    const success = editingItem ? await update(editingItem.id, form) : await create(form);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  const countItems = (items?: MenuItem[]): number => {
    if (!items) return 0;
    return items.reduce((acc, item) => acc + 1 + countItems(item.children), 0);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menus</h1>
          <p className="text-gray-500 mt-1">Manage navigation menus</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Menu
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "name", label: "Name", render: (i: Menu) => <span className="font-medium text-gray-900">{i.name}</span> },
          { key: "location", label: "Location", render: (i: Menu) => i.location || "-" },
          { key: "items", label: "Items", render: (i: Menu) => <Badge variant="secondary">{countItems(i.items)} items</Badge> },
          { key: "is_active", label: "Status", render: (i: Menu) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search menus..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit Menu" : "Add Menu"} onSubmit={handleSubmit} isLoading={isSubmitting}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Menu name" />
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. header, footer" />
        </div>
        <div className="flex items-center justify-between">
          <Label>Active</Label>
          <Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Menu"
        description={`Are you sure you want to delete "${deleteItem?.name}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
