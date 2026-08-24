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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface Role { id: number; name: string; }
interface User {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  roles: Role[];
}

export default function UsersPage() {
  const { data, pagination, isSubmitting, page, setPage, handleSearch, create, update, remove } =
    useCrud<User>({ endpoint: "/admin/users" });

  const [roles, setRoles] = useState<Role[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<User | null>(null);
  const [deleteItem, setDeleteItem] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", password_confirmation: "", role: "", is_active: true });

  useEffect(() => {
    api.get<Role[]>("/admin/roles").then((r) => setRoles(r.data));
  }, []);

  useEffect(() => {
    if (editingItem) {
      setForm({ name: editingItem.name, email: editingItem.email, password: "", password_confirmation: "", role: editingItem.roles?.[0]?.name || "", is_active: editingItem.is_active });
    } else {
      setForm({ name: "", email: "", password: "", password_confirmation: "", role: "", is_active: true });
    }
  }, [editingItem]);

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (!form.email.trim()) { toast.error("Email is required"); return; }
    if (!editingItem && !form.password) { toast.error("Password is required"); return; }
    if (form.password && form.password !== form.password_confirmation) { toast.error("Passwords don't match"); return; }
    if (!form.role) { toast.error("Role is required"); return; }
    const payload: Record<string, unknown> = { ...form };
    if (!form.password) { delete payload.password; delete payload.password_confirmation; }
    const success = editingItem ? await update(editingItem.id, payload) : await create(payload);
    if (success) { setModalOpen(false); setEditingItem(null); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-500 mt-1">Manage system users</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add User
        </Button>
      </div>

      <DataTable
        data={data}
        columns={[
          { key: "name", label: "Name", render: (i: User) => <span className="font-medium text-gray-900">{i.name}</span> },
          { key: "email", label: "Email" },
          { key: "roles", label: "Role", render: (i: User) => i.roles?.map((r) => <Badge key={r.id} variant="secondary" className="mr-1">{r.name}</Badge>) || "-" },
          { key: "is_active", label: "Status", render: (i: User) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={handleSearch}
        searchPlaceholder="Search users..."
        onEdit={(i) => { setEditingItem(i); setModalOpen(true); }}
        onDelete={setDeleteItem}
      />

      <CrudModal open={modalOpen} onOpenChange={setModalOpen} title={editingItem ? "Edit User" : "Add User"} onSubmit={handleSubmit} isLoading={isSubmitting}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
        </div>
        <div className="space-y-2">
          <Label>Email *</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
        </div>
        <div className="space-y-2">
          <Label>{editingItem ? "New Password (leave blank to keep)" : "Password *"}</Label>
          <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" />
        </div>
        {form.password && (
          <div className="space-y-2">
            <Label>Confirm Password</Label>
            <Input type="password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} placeholder="Confirm password" />
          </div>
        )}
        <div className="space-y-2">
          <Label>Role *</Label>
          <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
            <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
            <SelectContent>
              {roles.map((r) => <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between">
          <Label>Active</Label>
          <Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete User"
        description={`Are you sure you want to delete "${deleteItem?.name}"? This action cannot be undone.`}
        onConfirm={async () => { if (deleteItem) { const s = await remove(deleteItem.id); if (s) setDeleteItem(null); } }} />
    </div>
  );
}
