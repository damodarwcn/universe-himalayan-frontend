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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface Country { id: number; name: string; }
interface Destination {
  id: number;
  name: string;
  slug: string;
  country_id: number;
  country?: Country;
  description: string | null;
  is_active: boolean;
  sort_order: number;
}

export default function DestinationsPage() {
  const { data, pagination, isLoading, isSubmitting, page, setPage, handleSearch, fetchData, create, update, remove } =
    useCrud<Destination>({ endpoint: "/admin/destinations" });

  const [countries, setCountries] = useState<Country[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Destination | null>(null);
  const [deleteItem, setDeleteItem] = useState<Destination | null>(null);

  const [form, setForm] = useState({
    name: "",
    country_id: "",
    description: "",
    is_active: true,
    sort_order: 0,
  });

  useEffect(() => {
    api.get<Country[]>("/admin/countries", { per_page: 100 }).then((r) => setCountries(r.data));
  }, []);

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name,
        country_id: String(editingItem.country_id),
        description: editingItem.description || "",
        is_active: editingItem.is_active,
        sort_order: editingItem.sort_order || 0,
      });
    } else {
      setForm({ name: "", country_id: "", description: "", is_active: true, sort_order: 0 });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (!form.country_id) { toast.error("Country is required"); return; }
    const payload = { ...form, country_id: Number(form.country_id) };
    const success = editingItem ? await update(editingItem.id, payload) : await create(payload);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  const columns = [
    { key: "name", label: "Name", render: (item: Destination) => <span className="font-medium text-gray-900">{item.name}</span> },
    { key: "country", label: "Country", render: (item: Destination) => item.country?.name || "-" },
    { key: "is_active", label: "Status", render: (item: Destination) => <Badge variant={item.is_active ? "success" : "secondary"}>{item.is_active ? "Active" : "Inactive"}</Badge> },
    { key: "sort_order", label: "Order" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Destinations</h1>
          <p className="text-gray-500 mt-1">Manage your destinations</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Destination
        </Button>
      </div>

      <DataTable
        data={data}
        columns={columns}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search destinations..."
        onEdit={(item) => { setEditingItem(item); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? "Edit Destination" : "Add Destination"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        submitText={editingItem ? "Update" : "Create"}
      >
        <div className="space-y-2">
          <Label>Country *</Label>
          <Select value={form.country_id} onValueChange={(v) => setForm({ ...form, country_id: v })}>
            <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
            <SelectContent>
              {countries.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Destination name" />
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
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

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Destination"
        description={`Are you sure you want to delete "${deleteItem?.name}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }}
      />
    </div>
  );
}
