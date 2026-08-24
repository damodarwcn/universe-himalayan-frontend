"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface Permission { id: number; name: string; }
interface Role { id: number; name: string; permissions: Permission[]; }

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Role state
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deleteRole, setDeleteRole] = useState<Role | null>(null);
  const [roleForm, setRoleForm] = useState({ name: "", permissions: [] as string[] });

  // Permission state
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [deletePerm, setDeletePerm] = useState<Permission | null>(null);
  const [permForm, setPermForm] = useState({ name: "" });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        api.get<Role[]>("/admin/roles"),
        api.get<Permission[]>("/admin/permissions"),
      ]);
      setRoles(rolesRes.data);
      setPermissions(permsRes.data);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Role handlers
  const handleRoleSubmit = async () => {
    if (!roleForm.name.trim()) { toast.error("Role name is required"); return; }
    try {
      if (editingRole) {
        await api.put(`/admin/roles/${editingRole.id}`, roleForm);
        toast.success("Role updated");
      } else {
        await api.post("/admin/roles", roleForm);
        toast.success("Role created");
      }
      setRoleModalOpen(false);
      setEditingRole(null);
      fetchData();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to save role");
    }
  };

  const handleRoleDelete = async () => {
    if (!deleteRole) return;
    try {
      await api.delete(`/admin/roles/${deleteRole.id}`);
      toast.success("Role deleted");
      setDeleteRole(null);
      fetchData();
    } catch {
      toast.error("Failed to delete role");
    }
  };

  // Permission handlers
  const handlePermSubmit = async () => {
    if (!permForm.name.trim()) { toast.error("Permission name is required"); return; }
    try {
      await api.post("/admin/permissions", permForm);
      toast.success("Permission created");
      setPermModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to create permission");
    }
  };

  const handlePermDelete = async () => {
    if (!deletePerm) return;
    try {
      await api.delete(`/admin/permissions/${deletePerm.id}`);
      toast.success("Permission deleted");
      setDeletePerm(null);
      fetchData();
    } catch {
      toast.error("Failed to delete permission");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Roles & Permissions</h1>
        <p className="text-gray-500 mt-1">Manage user roles and permissions</p>
      </div>

      <Tabs defaultValue="roles">
        <TabsList>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="roles">
          <div className="mt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Roles</h3>
              <Button onClick={() => { setEditingRole(null); setRoleForm({ name: "", permissions: [] }); setRoleModalOpen(true); }}>
                <Plus className="h-4 w-4 mr-1" /> Add Role
              </Button>
            </div>
            <DataTable
              data={roles}
              columns={[
                { key: "name", label: "Name", render: (i: Role) => <span className="font-medium text-gray-900">{i.name}</span> },
                { key: "permissions", label: "Permissions", render: (i: Role) => (
                  <div className="flex flex-wrap gap-1">
                    {i.permissions?.slice(0, 3).map((p) => <Badge key={p.id} variant="secondary" className="text-xs">{p.name}</Badge>)}
                    {(i.permissions?.length || 0) > 3 && <Badge variant="secondary" className="text-xs">+{(i.permissions?.length || 0) - 3} more</Badge>}
                  </div>
                )},
              ]}
              onEdit={(i) => {
                setEditingRole(i);
                setRoleForm({ name: i.name, permissions: i.permissions?.map((p) => p.name) || [] });
                setRoleModalOpen(true);
              }}
              onDelete={setDeleteRole}
            />
          </div>
        </TabsContent>

        <TabsContent value="permissions">
          <div className="mt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Permissions</h3>
              <Button onClick={() => { setPermForm({ name: "" }); setPermModalOpen(true); }}>
                <Plus className="h-4 w-4 mr-1" /> Add Permission
              </Button>
            </div>
            <DataTable
              data={permissions}
              columns={[
                { key: "name", label: "Name", render: (i: Permission) => <span className="font-medium text-gray-900">{i.name}</span> },
              ]}
              onDelete={setDeletePerm}
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Role Modal */}
      <CrudModal open={roleModalOpen} onOpenChange={setRoleModalOpen} title={editingRole ? "Edit Role" : "Add Role"} onSubmit={handleRoleSubmit}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} placeholder="Role name" />
        </div>
        <div className="space-y-2">
          <Label>Permissions</Label>
          <div className="border border-gray-200 rounded-[2px] p-3 max-h-48 overflow-y-auto space-y-2">
            {permissions.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={roleForm.permissions.includes(p.name)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setRoleForm({ ...roleForm, permissions: [...roleForm.permissions, p.name] });
                    } else {
                      setRoleForm({ ...roleForm, permissions: roleForm.permissions.filter((x) => x !== p.name) });
                    }
                  }}
                  className="rounded-[2px]"
                />
                {p.name}
              </label>
            ))}
            {permissions.length === 0 && <p className="text-sm text-gray-500">No permissions available. Create some first.</p>}
          </div>
        </div>
      </CrudModal>

      {/* Permission Modal */}
      <CrudModal open={permModalOpen} onOpenChange={setPermModalOpen} title="Add Permission" onSubmit={handlePermSubmit}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={permForm.name} onChange={(e) => setPermForm({ name: e.target.value })} placeholder="e.g. manage_trips" />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteRole} onOpenChange={(o) => !o && setDeleteRole(null)} title="Delete Role"
        description={`Are you sure you want to delete role "${deleteRole?.name}"?`} onConfirm={handleRoleDelete} />

      <ConfirmDialog open={!!deletePerm} onOpenChange={(o) => !o && setDeletePerm(null)} title="Delete Permission"
        description={`Are you sure you want to delete permission "${deletePerm?.name}"?`} onConfirm={handlePermDelete} />
    </div>
  );
}
