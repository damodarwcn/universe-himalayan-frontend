"use client";

import { useState, useEffect } from "react";
import { useCrud } from "@/hooks/use-crud";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ImageUpload } from "@/components/admin/image-upload";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextEditor } from "@/components/admin/text-editor";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface TeamMember {
  id: number;
  name: string;
  slug: string;
  designation: string | null;
  bio: string | null;
  image: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
}

export default function TeamMembersPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<TeamMember>({ endpoint: "/admin/team-members" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TeamMember | null>(null);
  const [deleteItem, setDeleteItem] = useState<TeamMember | null>(null);
  const [form, setForm] = useState({
    name: "", designation: "", bio: "", email: "", phone: "", is_active: true, sort_order: 0,
    image: null as string | null,
    seo_title: "", seo_description: "", seo_keywords: "",
  });

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name, designation: editingItem.designation || "", bio: editingItem.bio || "",
        email: editingItem.email || "", phone: editingItem.phone || "", is_active: editingItem.is_active,
        sort_order: editingItem.sort_order || 0, image: editingItem.image || null,
        seo_title: editingItem.seo_title || "", seo_description: editingItem.seo_description || "",
        seo_keywords: editingItem.seo_keywords || "",
      });
    } else {
      setForm({ name: "", designation: "", bio: "", email: "", phone: "", is_active: true, sort_order: 0, image: null, seo_title: "", seo_description: "", seo_keywords: "" });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    const success = editingItem ? await update(editingItem.id, form) : await create(form);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="text-gray-500 mt-1">Manage team members</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Team Member
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          {
            key: "name", label: "Name", render: (i: TeamMember) => (
              <div className="flex items-center gap-3">
                {i.image ? (
                  <img src={i.image} alt={i.name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-[#136ca7] flex items-center justify-center">
                    <span className="text-xs text-white font-medium">{i.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                )}
                <span className="font-medium text-gray-900">{i.name}</span>
              </div>
            ),
          },
          { key: "designation", label: "Designation", render: (i: TeamMember) => i.designation || "-" },
          { key: "email", label: "Email", render: (i: TeamMember) => i.email || "-" },
          { key: "is_active", label: "Status", render: (i: TeamMember) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search team members..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit Team Member" : "Add Team Member"} onSubmit={handleSubmit} isLoading={isSubmitting} width="max-w-3xl">
        <Tabs defaultValue="info">
          <TabsList>
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
            </div>
            <div className="space-y-2">
              <Label>Designation</Label>
              <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Tour Guide" />
            </div>
            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} label="Profile Photo" />
            <div className="space-y-2">
              <TextEditor
                value={form.bio}
                onChange={(v) => setForm({ ...form, bio: v })}
                label="Bio (Rich Text)"
                placeholder="Write the guide's story, experience and specialties..."
                minHeight="200px"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1234567890" />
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
          </TabsContent>

          <TabsContent value="seo" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>SEO Title</Label>
              <Input value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} placeholder="Meta title" />
            </div>
            <div className="space-y-2">
              <Label>SEO Description</Label>
              <Textarea value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} placeholder="Meta description" rows={3} />
            </div>
            <div className="space-y-2">
              <Label>SEO Keywords</Label>
              <Input value={form.seo_keywords} onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })} placeholder="keyword1, keyword2" />
            </div>
          </TabsContent>
        </Tabs>
      </CrudModal>

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Team Member"
        description={`Are you sure you want to delete "${deleteItem?.name}"?`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
