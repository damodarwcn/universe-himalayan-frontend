"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus, Trash2, GripVertical, ChevronDown, ChevronRight,
  ExternalLink, Settings,
} from "lucide-react";
import { toast } from "sonner";

interface ActivityPref {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

interface MenuItem {
  id: number;
  menu_id: number;
  parent_id: number | null;
  label: string;
  url: string | null;
  target: string;
  icon: string | null;
  type: string;
  reference_id: number | null;
  mega_config?: { activity_preference_ids?: number[]; destination_ids?: number[] } | null;
  is_active: boolean;
  sort_order: number;
  children?: MenuItem[];
}

interface Menu {
  id: number;
  name: string;
  slug: string;
  location: string | null;
  is_active: boolean;
  items?: MenuItem[];
}

interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

/* ── Menu Item Row ── */
function MenuItemRow({
  item,
  depth,
  onEdit,
  onDelete,
}: {
  item: MenuItem;
  depth: number;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <>
      <div
        className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 hover:bg-gray-50 group"
        style={{ paddingLeft: `${12 + depth * 24}px` }}
      >
        <GripVertical className="h-4 w-4 text-gray-300 shrink-0 cursor-grab" />

        {hasChildren ? (
          <button onClick={() => setExpanded(!expanded)} className="shrink-0">
            {expanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
          </button>
        ) : (
          <div className="w-4 shrink-0" />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900 truncate">{item.label}</span>
            {item.type === "mega" && <Badge variant="success" className="text-[10px]">Mega</Badge>}
            {!item.is_active && <Badge variant="secondary" className="text-[10px]">Inactive</Badge>}
            {item.target === "_blank" && <ExternalLink className="h-3 w-3 text-gray-400 shrink-0" />}
          </div>
          {item.url && <p className="text-xs text-gray-500 truncate">{item.url}</p>}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onEdit(item)}>
            <Settings className="h-3 w-3 mr-1" /> Edit
          </Button>
          <button onClick={() => onDelete(item)} className="p-1 text-gray-400 hover:text-red-600">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {expanded && hasChildren && item.children!.map((child) => (
        <MenuItemRow
          key={child.id}
          item={child}
          depth={depth + 1}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </>
  );
}

/* ── Main Page ── */
export default function MenusPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  // Menu CRUD
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [deleteMenu, setDeleteMenu] = useState<Menu | null>(null);
  const [menuForm, setMenuForm] = useState({ name: "", location: "", is_active: true });

  // Menu Item CRUD
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<MenuItem | null>(null);
  const [itemForm, setItemForm] = useState({
    label: "", url: "", target: "_self", icon: "", type: "custom",
    reference_id: "", parent_id: "0", is_active: true, sort_order: 0,
    mega_activity_ids: [] as number[],
    mega_destination_ids: [] as number[],
  });

  // Activity preferences for mega menu
  const [activityPrefs, setActivityPrefs] = useState<ActivityPref[]>([]);
  // Destinations for mega menu
  const [allDestinations, setAllDestinations] = useState<ActivityPref[]>([]);

  const fetchMenus = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<Menu[]>("/admin/menus", { per_page: 15, page, search: search || undefined });
      setMenus(response.data);
      setPagination(response.pagination || null);
    } catch {
      toast.error("Failed to load menus");
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  const fetchMenuDetail = useCallback(async (menuId: number) => {
    try {
      const response = await api.get<Menu>(`/admin/menus/${menuId}`);
      setSelectedMenu(response.data);
    } catch {
      toast.error("Failed to load menu items");
    }
  }, []);

  useEffect(() => { fetchMenus(); }, [fetchMenus]);

  // Fetch activity preferences for mega menu
  useEffect(() => {
    api.get<ActivityPref[]>("/admin/activity-preferences", { per_page: 100 }).then((res) => {
      setActivityPrefs(res.data || []);
    }).catch(() => {});
    api.get<ActivityPref[]>("/admin/destinations", { per_page: 100 }).then((res) => {
      setAllDestinations(res.data || []);
    }).catch(() => {});
  }, []);

  // Menu handlers
  const handleMenuSubmit = async () => {
    if (!menuForm.name.trim()) { toast.error("Name is required"); return; }
    setIsSubmitting(true);
    try {
      if (editingMenu) {
        await api.put(`/admin/menus/${editingMenu.id}`, menuForm);
        toast.success("Menu updated");
      } else {
        const res = await api.post("/admin/menus", menuForm);
        toast.success("Menu created");
        setMenuModalOpen(false);
        setEditingMenu(null);
        fetchMenus();
        return;
      }
      setMenuModalOpen(false);
      setEditingMenu(null);
      fetchMenus();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to save menu");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMenuDelete = async () => {
    if (!deleteMenu) return;
    try {
      await api.delete(`/admin/menus/${deleteMenu.id}`);
      toast.success("Menu deleted");
      setDeleteMenu(null);
      if (selectedMenu?.id === deleteMenu.id) setSelectedMenu(null);
      fetchMenus();
    } catch {
      toast.error("Failed to delete menu");
    }
  };

  // Menu Item handlers
  const openAddItem = (parentId: number = 0) => {
    setEditingItem(null);
    setItemForm({ label: "", url: "", target: "_self", icon: "", type: "custom", reference_id: "", parent_id: String(parentId), is_active: true, sort_order: 0, mega_activity_ids: [], mega_destination_ids: [] });
    setItemModalOpen(true);
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setItemForm({
      label: item.label,
      url: item.url || "",
      target: item.target || "_self",
      icon: item.icon || "",
      type: item.type || "custom",
      reference_id: item.reference_id ? String(item.reference_id) : "",
      parent_id: item.parent_id ? String(item.parent_id) : "0",
      is_active: item.is_active,
      sort_order: item.sort_order || 0,
      mega_activity_ids: item.mega_config?.activity_preference_ids || [],
      mega_destination_ids: item.mega_config?.destination_ids || [],
    });
    setItemModalOpen(true);
  };

  const handleItemSubmit = async () => {
    if (!itemForm.label.trim()) { toast.error("Label is required"); return; }
    if (!selectedMenu) return;
    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        menu_id: selectedMenu.id,
        label: itemForm.label,
        url: itemForm.url || null,
        target: itemForm.target,
        icon: itemForm.icon || null,
        type: itemForm.type,
        reference_id: itemForm.reference_id ? Number(itemForm.reference_id) : null,
        parent_id: itemForm.parent_id === "0" ? null : Number(itemForm.parent_id),
        is_active: itemForm.is_active,
        sort_order: itemForm.sort_order,
      };
      if (itemForm.type === "mega") {
        payload.mega_config = {
          activity_preference_ids: itemForm.mega_activity_ids,
          destination_ids: itemForm.mega_destination_ids,
        };
      }
      if (editingItem) {
        await api.put(`/admin/menus/items/${editingItem.id}`, payload);
        toast.success("Item updated");
      } else {
        await api.post("/admin/menus/items", payload);
        toast.success("Item added");
      }
      setItemModalOpen(false);
      setEditingItem(null);
      await fetchMenuDetail(selectedMenu.id);
      fetchMenus();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e.message || "Failed to save item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleItemDelete = async () => {
    if (!deleteItem) return;
    try {
      await api.delete(`/admin/menus/items/${deleteItem.id}`);
      toast.success("Item deleted");
      setDeleteItem(null);
      if (selectedMenu) {
        await fetchMenuDetail(selectedMenu.id);
        fetchMenus();
      }
    } catch {
      toast.error("Failed to delete item");
    }
  };

  const getAllParentItems = (items?: MenuItem[]): MenuItem[] => {
    if (!items) return [];
    const result: MenuItem[] = [];
    for (const item of items) {
      result.push(item);
      if (item.children?.length) result.push(...getAllParentItems(item.children));
    }
    return result;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menus</h1>
          <p className="text-gray-500 mt-1">Manage navigation menus and their items</p>
        </div>
        <Button onClick={() => { setEditingMenu(null); setMenuForm({ name: "", location: "", is_active: true }); setMenuModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Menu
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu List */}
        <div className={selectedMenu ? "lg:col-span-1" : "lg:col-span-3"}>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
            </div>
          ) : (
            <DataTable
              data={menus}
              columns={[
                { key: "name", label: "Name", render: (i: Menu) => <span className="font-medium text-gray-900">{i.name}</span> },
                { key: "location", label: "Location", render: (i: Menu) => i.location || "-" },
                { key: "items", label: "Items", render: (i: Menu) => <Badge variant="secondary">{getAllParentItems(i.items).length} items</Badge> },
                { key: "is_active", label: "Status", render: (i: Menu) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
              ]}
              pagination={pagination || undefined}
              onPageChange={setPage}
              onSearch={(q) => { setSearch(q); setPage(1); }}
              searchPlaceholder="Search menus..."
              onEdit={(i) => { setEditingMenu(i); setMenuForm({ name: i.name, location: i.location || "", is_active: i.is_active }); setMenuModalOpen(true); }}
              onDelete={setDeleteMenu}
              actions={(i) => (
                <div className="flex items-center gap-1">
                  <Button
                    variant={selectedMenu?.id === i.id ? "default" : "ghost"}
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => {
                      setSelectedMenu(i);
                      fetchMenuDetail(i.id);
                    }}
                  >
                    Manage Items
                  </Button>
                </div>
              )}
            />
          )}
        </div>

        {/* Menu Items Panel */}
        {selectedMenu && (
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{selectedMenu.name}</CardTitle>
                  <p className="text-sm text-gray-500 mt-0.5">{selectedMenu.location || "No location"} &middot; {getAllParentItems(selectedMenu.items).length} items</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => openAddItem(0)}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Item
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedMenu(null)}>
                    Close
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {!selectedMenu.items?.length ? (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-sm">No menu items yet.</p>
                    <p className="text-xs text-gray-400 mt-1">Click "Add Item" to start building your menu.</p>
                  </div>
                ) : (
                  <div className="border-t border-gray-200">
                    {selectedMenu.items.map((item) => (
                      <MenuItemRow
                        key={item.id}
                        item={item}
                        depth={0}
                        onEdit={openEditItem}
                        onDelete={setDeleteItem}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Menu CRUD Modal */}
      <CrudModal open={menuModalOpen} onOpenChange={setMenuModalOpen} title={editingMenu ? "Edit Menu" : "Add Menu"} onSubmit={handleMenuSubmit} isLoading={isSubmitting}>
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} placeholder="Menu name" />
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Input value={menuForm.location} onChange={(e) => setMenuForm({ ...menuForm, location: e.target.value })} placeholder="e.g. header, footer" />
        </div>
        <div className="flex items-center justify-between">
          <Label>Active</Label>
          <Switch checked={menuForm.is_active} onCheckedChange={(c) => setMenuForm({ ...menuForm, is_active: c })} />
        </div>
      </CrudModal>

      {/* Menu Item Modal */}
      <CrudModal open={itemModalOpen} onOpenChange={setItemModalOpen} title={editingItem ? "Edit Menu Item" : "Add Menu Item"} onSubmit={handleItemSubmit} isLoading={isSubmitting} width="max-w-xl">
        <div className="space-y-2">
          <Label>Label *</Label>
          <Input value={itemForm.label} onChange={(e) => setItemForm({ ...itemForm, label: e.target.value })} placeholder="Menu item label" />
        </div>
        <div className="space-y-2">
          <Label>URL {itemForm.type === "mega" ? "(optional for mega menu)" : "*"}</Label>
          <Input value={itemForm.url} onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })} placeholder="https://..." />
        </div>
        {itemForm.type === "mega" && (
          <>
            <div className="space-y-2">
              <Label>Activity Preferences</Label>
              <p className="text-xs text-gray-500">Select the activities to show in the mega menu dropdown.</p>
              <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
                {activityPrefs.length === 0 ? (
                  <p className="text-xs text-gray-400">No activity preferences found. Create some in Activities first.</p>
                ) : (
                  activityPrefs.map((ap) => (
                    <label key={ap.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={itemForm.mega_activity_ids.includes(ap.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setItemForm({ ...itemForm, mega_activity_ids: [...itemForm.mega_activity_ids, ap.id] });
                          } else {
                            setItemForm({ ...itemForm, mega_activity_ids: itemForm.mega_activity_ids.filter((id) => id !== ap.id) });
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">{ap.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Destinations</Label>
              <p className="text-xs text-gray-500">Select the destinations to show in the mega menu dropdown.</p>
              <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
                {allDestinations.length === 0 ? (
                  <p className="text-xs text-gray-400">No destinations found. Create some in Destinations first.</p>
                ) : (
                  allDestinations.map((dest) => (
                    <label key={dest.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={itemForm.mega_destination_ids.includes(dest.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setItemForm({ ...itemForm, mega_destination_ids: [...itemForm.mega_destination_ids, dest.id] });
                          } else {
                            setItemForm({ ...itemForm, mega_destination_ids: itemForm.mega_destination_ids.filter((id) => id !== dest.id) });
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">{dest.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Target</Label>
            <Select value={itemForm.target} onValueChange={(v) => setItemForm({ ...itemForm, target: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_self">Same Window</SelectItem>
                <SelectItem value="_blank">New Window</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={itemForm.type} onValueChange={(v) => setItemForm({ ...itemForm, type: v, ...(v !== "mega" ? { mega_activity_ids: [], mega_destination_ids: [] } : {}) })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="custom">Custom Link</SelectItem>
                <SelectItem value="page">Page</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="destination">Destination</SelectItem>
                <SelectItem value="country">Country</SelectItem>
                <SelectItem value="mega">Mega Menu</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Icon</Label>
          <Input value={itemForm.icon} onChange={(e) => setItemForm({ ...itemForm, icon: e.target.value })} placeholder="Icon class or name (optional)" />
        </div>
        {selectedMenu && (
          <div className="space-y-2">
            <Label>Parent Item</Label>
            <Select value={itemForm.parent_id} onValueChange={(v) => setItemForm({ ...itemForm, parent_id: v })}>
              <SelectTrigger><SelectValue placeholder="Top level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Top Level (No Parent)</SelectItem>
                {getAllParentItems(selectedMenu.items)
                  .filter((i) => i.id !== editingItem?.id)
                  .map((i) => (
                    <SelectItem key={i.id} value={String(i.id)}>{i.label}</SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Sort Order</Label>
            <Input type="number" value={itemForm.sort_order} onChange={(e) => setItemForm({ ...itemForm, sort_order: parseInt(e.target.value) || 0 })} />
          </div>
          {itemForm.type !== "custom" && (
            <div className="space-y-2">
              <Label>Reference ID</Label>
              <Input type="number" value={itemForm.reference_id} onChange={(e) => setItemForm({ ...itemForm, reference_id: e.target.value })} placeholder="ID" />
            </div>
          )}
        </div>
        <div className="flex items-center justify-between">
          <Label>Active</Label>
          <Switch checked={itemForm.is_active} onCheckedChange={(c) => setItemForm({ ...itemForm, is_active: c })} />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteMenu} onOpenChange={(o) => !o && setDeleteMenu(null)} title="Delete Menu"
        description={`Are you sure you want to delete "${deleteMenu?.name}" and all its items?`}
        onConfirm={handleMenuDelete} />

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Menu Item"
        description={`Are you sure you want to delete "${deleteItem?.label}"?`}
        onConfirm={handleItemDelete} />
    </div>
  );
}
