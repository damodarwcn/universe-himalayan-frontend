"use client";

import { useState, useEffect } from "react";
import { useCrud } from "@/hooks/use-crud";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TextEditor } from "@/components/admin/text-editor";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface ArticleCategory { id: number; name: string; }
interface Article {
  id: number;
  article_category_id: number;
  article_category?: ArticleCategory;
  title: string;
  slug: string;
  short_description: string | null;
  author_name: string | null;
  is_published: boolean;
  is_featured: boolean;
  views_count: number;
}

export default function ArticlesPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Article>({ endpoint: "/admin/articles" });

  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Article | null>(null);
  const [deleteItem, setDeleteItem] = useState<Article | null>(null);
  const [form, setForm] = useState({ article_category_id: "", title: "", short_description: "", content: "", author_name: "", is_published: false, is_featured: false });

  useEffect(() => {
    api.get<ArticleCategory[]>("/admin/article-categories", { per_page: 100 }).then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    if (editingItem) {
      setForm({ article_category_id: String(editingItem.article_category_id), title: editingItem.title, short_description: editingItem.short_description || "", content: "", author_name: editingItem.author_name || "", is_published: editingItem.is_published, is_featured: editingItem.is_featured });
    } else {
      setForm({ article_category_id: "", title: "", short_description: "", content: "", author_name: "", is_published: false, is_featured: false });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    if (!form.article_category_id) { toast.error("Category is required"); return; }
    const payload = { ...form, article_category_id: Number(form.article_category_id) };
    const success = editingItem ? await update(editingItem.id, payload) : await create(payload);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Articles</h1>
          <p className="text-gray-500 mt-1">Manage blog articles</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Article
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "title", label: "Title", render: (i: Article) => <span className="font-medium text-gray-900">{i.title}</span> },
          { key: "article_category", label: "Category", render: (i: Article) => i.article_category?.name || "-" },
          { key: "author_name", label: "Author", render: (i: Article) => i.author_name || "-" },
          { key: "is_published", label: "Published", render: (i: Article) => <Badge variant={i.is_published ? "success" : "secondary"}>{i.is_published ? "Yes" : "No"}</Badge> },
          { key: "views_count", label: "Views" },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search articles..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit Article" : "Add Article"} onSubmit={handleSubmit} isLoading={isSubmitting} width="max-w-2xl">
        <div className="space-y-2">
          <Label>Category *</Label>
          <Select value={form.article_category_id} onValueChange={(v) => setForm({ ...form, article_category_id: v })}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Title *</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article title" />
        </div>
        <div className="space-y-2">
          <Label>Short Description</Label>
          <Textarea value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} placeholder="Short description" />
        </div>
        <div className="space-y-2">
          <TextEditor value={form.content} onChange={(v) => setForm({ ...form, content: v })} label="Content" placeholder="Write article content..." minHeight="200px" />
        </div>
        <div className="space-y-2">
          <Label>Author Name</Label>
          <Input value={form.author_name} onChange={(e) => setForm({ ...form, author_name: e.target.value })} placeholder="Author name" />
        </div>
        <div className="flex items-center justify-between">
          <Label>Published</Label>
          <Switch checked={form.is_published} onCheckedChange={(c) => setForm({ ...form, is_published: c })} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Featured</Label>
          <Switch checked={form.is_featured} onCheckedChange={(c) => setForm({ ...form, is_featured: c })} />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Article"
        description={`Are you sure you want to delete "${deleteItem?.title}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
