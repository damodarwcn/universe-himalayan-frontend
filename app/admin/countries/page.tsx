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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Country {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  iso_code: string | null;
  is_active: boolean;
  sort_order: number;
}

export default function CountriesPage() {
  const { data, pagination, isLoading, isSubmitting, search, page, setPage, handleSearch, fetchData, create, update, remove } =
    useCrud<Country>({ endpoint: "/admin/countries" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Country | null>(null);
  const [deleteItem, setDeleteItem] = useState<Country | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    iso_code: "",
    is_active: true,
    sort_order: 0,
  });

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name,
        description: editingItem.description || "",
        iso_code: editingItem.iso_code || "",
        is_active: editingItem.is_active,
        sort_order: editingItem.sort_order || 0,
      });
    } else {
      setForm({ name: "", description: "", iso_code: "", is_active: true, sort_order: 0 });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Country name is required");
      return;
    }
    let success: boolean;
    if (editingItem) {
      success = await update(editingItem.id, form);
    } else {
      success = await create(form);
    }
    if (success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    const success = await remove(deleteItem.id);
    if (success) setDeleteItem(null);
  };

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (item: Country) => (
        <span className="font-medium text-gray-900">{item.name}</span>
      ),
    },
    { key: "iso_code", label: "ISO Code", render: (item: Country) => item.iso_code || "-" },
    {
      key: "is_active",
      label: "Status",
      render: (item: Country) => (
        <Badge variant={item.is_active ? "success" : "secondary"}>
          {item.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    { key: "sort_order", label: "Order" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Countries</h1>
          <p className="text-gray-500 mt-1">Manage your countries</p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Country
        </Button>
      </div>

      <DataTable
        data={data}
        columns={columns}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search countries..."
        onEdit={(item) => {
          setEditingItem(item);
          setModalOpen(true);
        }}
        onDelete={setDeleteItem}
      />

      <CrudModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? "Edit Country" : "Add Country"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        submitText={editingItem ? "Update" : "Create"}
      >
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Country name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="iso_code">ISO Code</Label>
          <Input
            id="iso_code"
            value={form.iso_code}
            onChange={(e) => setForm({ ...form, iso_code: e.target.value })}
            placeholder="US"
            maxLength={10}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Country description"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sort_order">Sort Order</Label>
          <Input
            id="sort_order"
            type="number"
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
          />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="is_active">Active</Label>
          <Switch
            id="is_active"
            checked={form.is_active}
            onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
          />
        </div>
      </CrudModal>

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
        title="Delete Country"
        description={`Are you sure you want to delete "${deleteItem?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        confirmText="Delete"
      />
    </div>
  );
}
