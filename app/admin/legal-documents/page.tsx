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
import { ImageUpload } from "@/components/admin/image-upload";
import { Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils";

interface LegalDocument {
  id: number;
  title: string;
  document_image: string;
  is_active: boolean;
  sort_order: number;
}

const emptyForm = { title: "", document_image: "", is_active: true, sort_order: 0 };

export default function LegalDocumentsPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<LegalDocument>({ endpoint: "/admin/legal-documents" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LegalDocument | null>(null);
  const [deleteItem, setDeleteItem] = useState<LegalDocument | null>(null);
  const [form, setForm] = useState({ ...emptyForm });

  useEffect(() => {
    if (editingItem) {
      setForm({
        title: editingItem.title,
        document_image: editingItem.document_image,
        is_active: editingItem.is_active,
        sort_order: editingItem.sort_order || 0,
      });
    } else {
      setForm({ ...emptyForm });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error("Document title is required");
      return;
    }
    if (!form.document_image) {
      toast.error("Please upload the document image");
      return;
    }
    const payload = {
      title: form.title,
      document_image: form.document_image,
      is_active: form.is_active,
      sort_order: Number(form.sort_order) || 0,
    };
    const success = editingItem ? await update(editingItem.id, payload) : await create(payload);
    if (success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Legal Documents</h1>
          <p className="text-gray-500 mt-1">
            Upload official documents (registration, licenses) with a title — shown on the public
            Legal Documents page
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1" /> Add Document
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          {
            key: "document_image",
            label: "Document",
            render: (i: LegalDocument) => (
              <div className="flex items-center gap-3">
                <div className="h-12 w-10 rounded-[2px] overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getImageUrl(i.document_image)}
                    alt={i.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <ShieldCheck className="h-4 w-4 text-gray-300" />
              </div>
            ),
          },
          {
            key: "title",
            label: "Title",
            render: (i: LegalDocument) => <span className="font-medium text-gray-900">{i.title}</span>,
          },
          {
            key: "is_active",
            label: "Status",
            render: (i: LegalDocument) => (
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
        searchPlaceholder="Search documents..."
        onEdit={(i) => {
          setEditingItem(i);
          setModalOpen(true);
        }}
        onDelete={setDeleteItem}
      />

      <CrudModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? "Edit Document" : "Add Document"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-2">
          <Label>Document Title *</Label>
          <Input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Company Registration Certificate"
          />
        </div>
        <div className="space-y-2">
          <ImageUpload
            value={form.document_image}
            onChange={(url) => setForm({ ...form, document_image: url || "" })}
            label="Document Image *"
          />
          <p className="text-xs text-gray-400">
            Upload a clear image/scan of the document (JPG, PNG, WebP up to 10MB).
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Sort Order</Label>
            <Input
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="flex items-center justify-between md:pt-6">
            <Label>Active</Label>
            <Switch
              checked={form.is_active}
              onCheckedChange={(c) => setForm({ ...form, is_active: c })}
            />
          </div>
        </div>
      </CrudModal>

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Document"
        description={`Are you sure you want to delete "${deleteItem?.title}"?`}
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
