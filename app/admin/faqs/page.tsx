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

interface FaqCategory { id: number; name: string; }
interface Faq {
  id: number;
  faq_category_id: number;
  faq_category?: FaqCategory;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
}

export default function FaqsPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Faq>({ endpoint: "/admin/faqs" });

  const [categories, setCategories] = useState<FaqCategory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Faq | null>(null);
  const [deleteItem, setDeleteItem] = useState<Faq | null>(null);
  const [form, setForm] = useState({ faq_category_id: "", question: "", answer: "", is_active: true, sort_order: 0 });

  useEffect(() => {
    api.get<FaqCategory[]>("/admin/faq-categories", { per_page: 100 }).then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    if (editingItem) {
      setForm({ faq_category_id: String(editingItem.faq_category_id), question: editingItem.question, answer: editingItem.answer, is_active: editingItem.is_active, sort_order: editingItem.sort_order || 0 });
    } else {
      setForm({ faq_category_id: "", question: "", answer: "", is_active: true, sort_order: 0 });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.question.trim()) { toast.error("Question is required"); return; }
    if (!form.answer.trim()) { toast.error("Answer is required"); return; }
    if (!form.faq_category_id) { toast.error("Category is required"); return; }
    const payload = { ...form, faq_category_id: Number(form.faq_category_id) };
    const success = editingItem ? await update(editingItem.id, payload) : await create(payload);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">FAQs</h1>
          <p className="text-gray-500 mt-1">Manage frequently asked questions</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add FAQ
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "question", label: "Question", render: (i: Faq) => <span className="font-medium text-gray-900">{i.question}</span> },
          { key: "faq_category", label: "Category", render: (i: Faq) => i.faq_category?.name || "-" },
          { key: "is_active", label: "Status", render: (i: Faq) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search FAQs..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit FAQ" : "Add FAQ"} onSubmit={handleSubmit} isLoading={isSubmitting} width="max-w-2xl">
        <div className="space-y-2">
          <Label>Category *</Label>
          <Select value={form.faq_category_id} onValueChange={(v) => setForm({ ...form, faq_category_id: v })}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Question *</Label>
          <Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="FAQ question" />
        </div>
        <div className="space-y-2">
          <Label>Answer *</Label>
          <Textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} placeholder="FAQ answer" rows={6} />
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

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete FAQ"
        description={`Are you sure you want to delete this FAQ?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
