"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { TextEditor } from "@/components/admin/text-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FileText, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface PageIntroRow {
  page_key: string;
  label: string;
  title: string | null;
  description: string | null;
  is_active: boolean;
}

export default function AdminPageDescriptionsPage() {
  const [rows, setRows] = useState<PageIntroRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<PageIntroRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<PageIntroRow | null>(null);
  const [form, setForm] = useState({ title: "", description: "", is_active: true });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get<PageIntroRow[]>("/admin/page-intros");
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error("Failed to load page descriptions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.label.toLowerCase().includes(q) || r.page_key.toLowerCase().includes(q)
    );
  }, [rows, search]);

  const openEditor = (row: PageIntroRow) => {
    setEditing(row);
    setForm({
      title: row.title || "",
      description: row.description || "",
      is_active: row.is_active,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!editing) return;
    setIsSaving(true);
    try {
      await api.put(`/admin/page-intros/${encodeURI(editing.page_key)}`, {
        title: form.title || null,
        description: form.description || null,
        is_active: form.is_active,
      });
      toast.success(`Description saved for "${editing.label}"`);
      setIsModalOpen(false);
      setEditing(null);
      await fetchData();
    } catch {
      toast.error("Failed to save description");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await api.delete(`/admin/page-intros/${encodeURI(deleteItem.page_key)}`);
      toast.success("Description removed");
      setDeleteItem(null);
      await fetchData();
    } catch {
      toast.error("Failed to remove description");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Page Descriptions</h1>
        <p className="text-gray-500 mt-1">
          Rich text shown above the content of each fixed page (Destinations, Activities, Trips and more). Leave a page empty to hide it.
        </p>
      </div>

      <div className="relative max-w-md mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages..."
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading pages...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-500">No pages match your search.</p>
      ) : (
        <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg bg-white overflow-hidden">
          {filtered.map((row) => (
            <div
              key={row.page_key}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-400 shrink-0" />
                  <span className="font-medium text-gray-900">{row.label}</span>
                  {row.description ? (
                    <Badge variant={row.is_active ? "success" : "secondary"}>
                      {row.is_active ? "Published" : "Hidden"}
                    </Badge>
                  ) : (
                    <Badge variant="secondary">No description</Badge>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">/{row.page_key}</p>
                {row.description && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2 max-w-2xl">
                    {row.description.replace(/<[^>]*>/g, " ").slice(0, 180)}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="sm" onClick={() => openEditor(row)}>
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  {row.description ? "Edit" : "Add"}
                </Button>
                {row.description && (
                  <Button variant="outline" size="sm" onClick={() => setDeleteItem(row)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CrudModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={`Description for /${editing?.page_key ?? ""}`}
        onSubmit={handleSubmit}
        isLoading={isSaving}
        width="max-w-3xl"
      >
        <div className="space-y-2">
          <Label>Internal Title (optional)</Label>
          <Input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. About page intro"
          />
        </div>

        <div className="space-y-2">
          <TextEditor
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
            label="Description (Rich Text)"
            placeholder="Write the description shown at the top of this page..."
            minHeight="180px"
          />
        </div>

        <div className="flex items-center gap-3">
          <Switch
            checked={form.is_active}
            onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
          />
          <Label>Show this description on the public page</Label>
        </div>
      </CrudModal>

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Remove Description"
        description={`Remove the top description for "${deleteItem?.label}"?`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
