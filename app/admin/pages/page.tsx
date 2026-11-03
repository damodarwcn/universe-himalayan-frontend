"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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
import { TextEditor } from "@/components/admin/text-editor";
import { ImageUpload } from "@/components/admin/image-upload";
import { Plus, ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";

interface PageItem {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  page_description: string | null;
  content: string | null;
  hero_image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  is_active: boolean;
  sort_order: number;
}

const emptyForm = {
  title: "",
  slug: "",
  short_description: "",
  page_description: "",
  content: "",
  hero_image: "",
  meta_title: "",
  meta_description: "",
  is_active: true,
  sort_order: 0,
};

export default function AdminPagesPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<PageItem>({ endpoint: "/admin/pages" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PageItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<PageItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });

  useEffect(() => {
    if (editingItem) {
      setForm({
        title: editingItem.title,
        slug: editingItem.slug,
        short_description: editingItem.short_description || "",
        page_description: editingItem.page_description || "",
        content: editingItem.content || "",
        hero_image: editingItem.hero_image || "",
        meta_title: editingItem.meta_title || "",
        meta_description: editingItem.meta_description || "",
        is_active: editingItem.is_active,
        sort_order: editingItem.sort_order || 0,
      });
    } else {
      setForm({ ...emptyForm });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error("Page title is required");
      return;
    }
    const payload = {
      title: form.title,
      slug: form.slug.trim() || undefined,
      short_description: form.short_description || undefined,
      page_description: form.page_description || undefined,
      content: form.content || undefined,
      hero_image: form.hero_image || undefined,
      meta_title: form.meta_title || undefined,
      meta_description: form.meta_description || undefined,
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
          <h1 className="text-2xl font-bold text-gray-900">Pages</h1>
          <p className="text-gray-500 mt-1">
            Create and manage general content pages (About, Legal notes, policies and more)
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1" /> Add Page
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          {
            key: "title",
            label: "Title",
            render: (i: PageItem) => (
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="font-medium text-gray-900">{i.title}</span>
              </div>
            ),
          },
          {
            key: "slug",
            label: "Page URL",
            render: (i: PageItem) => (
              <Link
                href={`/${i.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-[#136ca7] hover:underline text-sm"
              >
                /{i.slug}
                <ExternalLink className="h-3 w-3" />
              </Link>
            ),
          },
          {
            key: "is_active",
            label: "Status",
            render: (i: PageItem) => (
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
        searchPlaceholder="Search pages..."
        onEdit={(i) => {
          setEditingItem(i);
          setModalOpen(true);
        }}
        onDelete={setDeleteItem}
      />

      <CrudModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingItem ? "Edit Page" : "Add Page"}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        width="max-w-4xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                  slug: editingItem ? form.slug : slugify(e.target.value),
                })
              }
              placeholder="e.g. Terms & Conditions"
            />
          </div>
          <div className="space-y-2">
            <Label>URL Slug</Label>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400 text-sm">/</span>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                placeholder="terms-conditions"
              />
            </div>
            <p className="text-xs text-gray-400">Leave empty to auto-generate from the title.</p>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Short Description</Label>
          <Textarea
            value={form.short_description}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
            placeholder="Short summary shown under the page title"
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <TextEditor
            value={form.page_description}
            onChange={(v) => setForm({ ...form, page_description: v })}
            label="Page Top Description (Rich Text)"
            placeholder="Write a description that appears on top of the page content..."
            minHeight="120px"
          />
          <p className="text-xs text-gray-400">
            This rich text content appears above the main page content on the public site.
          </p>
        </div>

        <div className="space-y-2">
          <TextEditor
            value={form.content}
            onChange={(v) => setForm({ ...form, content: v })}
            label="Page Content"
            placeholder="Write your page content..."
            minHeight="240px"
          />
        </div>

        <div className="space-y-2">
          <ImageUpload
            value={form.hero_image}
            onChange={(url) => setForm({ ...form, hero_image: url || "" })}
            label="Hero Image"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Meta Title (SEO)</Label>
            <Input
              value={form.meta_title}
              onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
              placeholder="SEO title"
            />
          </div>
          <div className="space-y-2">
            <Label>Meta Description (SEO)</Label>
            <Input
              value={form.meta_description}
              onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
              placeholder="SEO description"
            />
          </div>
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
        title="Delete Page"
        description={`Are you sure you want to delete "${deleteItem?.title}"? Its public URL will stop working.`}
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
