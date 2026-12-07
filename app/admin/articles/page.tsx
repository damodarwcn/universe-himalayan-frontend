"use client";

import { useState, useEffect } from "react";
import { useCrud } from "@/hooks/use-crud";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUpload } from "@/components/admin/image-upload";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TextEditor } from "@/components/admin/text-editor";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { toast } from "sonner";

interface ArticleCategory { id: number; name: string; }
interface Article {
  id: number;
  article_category_id: number;
  article_category?: ArticleCategory;
  title: string;
  slug: string;
  short_description: string | null;
  content: string | null;
  featured_image: string | null;
  author_name: string | null;
  is_published: boolean;
  is_featured: boolean;
  views_count: number;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  seo_og_image?: string | null;
}

const emptyForm = {
  article_category_id: "",
  title: "",
  short_description: "",
  content: "",
  featured_image: null as string | null,
  author_name: "",
  is_published: false,
  is_featured: false,
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  seo_og_image: null as string | null,
};

function mapArticleToForm(item: Article) {
  return {
    article_category_id: item.article_category_id ? String(item.article_category_id) : "",
    title: item.title || "",
    short_description: item.short_description || "",
    content: item.content || "",
    featured_image: item.featured_image || null,
    author_name: item.author_name || "",
    is_published: Boolean(item.is_published),
    is_featured: Boolean(item.is_featured),
    seo_title: item.seo_title || "",
    seo_description: item.seo_description || "",
    seo_keywords: item.seo_keywords || "",
    seo_og_image: item.seo_og_image || null,
  };
}

export default function ArticlesPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<Article>({ endpoint: "/admin/articles" });

  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Article | null>(null);
  const [deleteItem, setDeleteItem] = useState<Article | null>(null);
  const [form, setForm] = useState({ ...emptyForm });

  useEffect(() => {
    api.get<ArticleCategory[]>("/admin/article-categories", { per_page: 100 }).then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    if (editingItem) {
      setForm(mapArticleToForm(editingItem));
    } else {
      setForm({ ...emptyForm });
    }
  }, [editingItem]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  };

  const handleOpenEdit = async (item: Article) => {
    setEditingItem(item);
    setForm(mapArticleToForm(item));
    setModalOpen(true);
    try {
      const res = await api.get<Article>(`/admin/articles/${item.id}`);
      if (res.data) {
        setEditingItem(res.data);
        setForm(mapArticleToForm(res.data));
      }
    } catch {
      // Keep list item data if single-item fetch fails
    }
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    if (!form.article_category_id) { toast.error("Category is required"); return; }
    const payload = {
      ...form,
      article_category_id: Number(form.article_category_id),
      featured_image: form.featured_image || null,
      seo_og_image: form.seo_og_image || null,
    };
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
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4 mr-1" /> Add Article
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          {
            key: "title",
            label: "Title",
            render: (i: Article) => (
              <div className="flex items-center gap-3">
                {i.featured_image ? (
                  <img src={getImageUrl(i.featured_image)} alt={i.title} className="h-8 w-8 rounded-[2px] object-cover shrink-0" />
                ) : (
                  <div className="h-8 w-8 rounded-[2px] bg-gray-100 flex items-center justify-center shrink-0">
                    <span className="text-[10px] text-gray-400">No img</span>
                  </div>
                )}
                <span className="font-medium text-gray-900">{i.title}</span>
              </div>
            ),
          },
          { key: "article_category", label: "Category", render: (i: Article) => i.article_category?.name || "-" },
          { key: "author_name", label: "Author", render: (i: Article) => i.author_name || "-" },
          { key: "is_published", label: "Published", render: (i: Article) => <Badge variant={i.is_published ? "success" : "secondary"}>{i.is_published ? "Yes" : "No"}</Badge> },
          { key: "views_count", label: "Views" },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search articles..."
        onEdit={handleOpenEdit}
        onDelete={setDeleteItem}
      />

      <CrudModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditingItem(null);
        }}
        title={editingItem ? "Edit Article" : "Add Article"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        width="max-w-2xl"
      >
        <Tabs defaultValue="general">
          <TabsList className="mb-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4">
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
            <ImageUpload
              value={form.featured_image}
              onChange={(url) => setForm({ ...form, featured_image: url })}
              label="Featured Image"
            />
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
          </TabsContent>

          <TabsContent value="seo" className="space-y-4">
            <div className="space-y-2">
              <Label>SEO Title</Label>
              <Input value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} placeholder="SEO title" />
            </div>
            <div className="space-y-2">
              <Label>SEO Description</Label>
              <Textarea value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} placeholder="Meta description" />
            </div>
            <div className="space-y-2">
              <Label>SEO Keywords</Label>
              <Input value={form.seo_keywords} onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })} placeholder="Comma-separated keywords" />
            </div>
            <ImageUpload
              value={form.seo_og_image}
              onChange={(url) => setForm({ ...form, seo_og_image: url })}
              label="OG Image"
            />
          </TabsContent>
        </Tabs>
      </CrudModal>

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Article"
        description={`Are you sure you want to delete "${deleteItem?.title}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
