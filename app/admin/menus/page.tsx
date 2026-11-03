"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal } from "@/components/admin/crud-modal";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE_PAGES, findSitePageByPath } from "@/lib/site-pages";
import {
  Plus, Trash2, GripVertical, ChevronDown, ChevronRight,
  ExternalLink, Pencil, Move, Compass, Sparkles, Search, X, Check,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ActivityPref {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  image?: string | null;
}

interface CmsPageOption {
  id: number;
  title: string;
  slug: string;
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
  mega_config?: {
    mega_type?: "categories" | "trips" | "activities";
    activity_preference_ids?: number[];
    destination_ids?: number[];
    trip_ids?: number[];
  } | null;
  is_active: boolean;
  sort_order: number;
  children?: MenuItem[];
}

interface AdminTripOption {
  id: number;
  title: string;
  trip_code?: string;
  destination?: { name: string };
  default_price?: number;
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

/* ── Tree helpers ── */
function countAllItems(items?: MenuItem[]): number {
  if (!items) return 0;
  let count = 0;
  const walk = (list: MenuItem[]) => {
    for (const it of list) {
      count += 1;
      if (it.children?.length) walk(it.children);
    }
  };
  walk(items);
  return count;
}

/** Find the sibling array + parent id that contain the given item. */
function findGroup(
  items: MenuItem[],
  id: number
): { item: MenuItem; siblings: MenuItem[]; parentId: number | null } | null {
  for (const item of items) {
    if (item.id === id) return { item, siblings: items, parentId: null };
    if (item.children?.length) {
      for (const child of item.children) {
        if (child.id === id) return { item: child, siblings: item.children, parentId: item.id };
      }
      const nested = findGroup(item.children, id);
      if (nested) return nested;
    }
  }
  return null;
}

function cloneItems(items: MenuItem[]): MenuItem[] {
  return JSON.parse(JSON.stringify(items)) as MenuItem[];
}

/* ── Menu Item Row ── */
function MenuItemRow({
  item,
  depth,
  draggingId,
  overId,
  onEdit,
  onDelete,
  onDragStartRow,
  onDragEndRow,
  onDragOverRow,
  onDragLeaveRow,
  onDropRow,
}: {
  item: MenuItem;
  depth: number;
  draggingId: number | null;
  overId: number | null;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onDragStartRow: (e: React.DragEvent, item: MenuItem) => void;
  onDragEndRow: () => void;
  onDragOverRow: (e: React.DragEvent, item: MenuItem) => void;
  onDragLeaveRow: (item: MenuItem) => void;
  onDropRow: (e: React.DragEvent, item: MenuItem) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = item.children && item.children.length > 0;
  const isDragging = draggingId === item.id;
  const isOver = overId === item.id && draggingId !== item.id;

  return (
    <>
      <div
        draggable
        onDragStart={(e) => {
          e.stopPropagation();
          onDragStartRow(e, item);
        }}
        onDragEnd={onDragEndRow}
        onDragOver={(e) => {
          e.stopPropagation();
          onDragOverRow(e, item);
        }}
        onDragLeave={() => {
          onDragLeaveRow(item);
        }}
        onDrop={(e) => {
          e.stopPropagation();
          onDropRow(e, item);
        }}
        className={cn(
          "flex items-center gap-2 px-3 py-2 border-b border-gray-100 hover:bg-gray-50",
          isDragging && "opacity-40 bg-[#136ca7]/5",
          isOver && "ring-2 ring-inset ring-[#136ca7] bg-[#136ca7]/5"
        )}
        style={{ paddingLeft: `${12 + depth * 24}px` }}
      >
        <GripVertical className="h-4 w-4 text-gray-300 shrink-0 cursor-grab hover:text-[#136ca7]" />

        {hasChildren ? (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="shrink-0"
            type="button"
          >
            {expanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
          </button>
        ) : (
          <div className="w-4 shrink-0" />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900 truncate">{item.label}</span>
            {item.type === "mega" && (
              <Badge variant="success" className="text-[10px]">
                {item.mega_config?.mega_type === "trips"
                  ? "Mega (Trips)"
                  : item.mega_config?.mega_type === "activities"
                    ? "Mega (Activities)"
                    : "Mega (Categories)"}
              </Badge>
            )}
            {item.type === "page" && (
              <Badge variant="secondary" className="text-[10px] bg-sky-50 text-sky-700 border border-sky-200">
                Page
              </Badge>
            )}
            {!item.is_active && <Badge variant="secondary" className="text-[10px]">Inactive</Badge>}
            {item.target === "_blank" && <ExternalLink className="h-3 w-3 text-gray-400 shrink-0" />}
          </div>
          {item.url && <p className="text-xs text-gray-500 truncate">{item.url}</p>}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="text-[10px] text-gray-300 uppercase tracking-wide mr-1 hidden sm:inline-flex items-center gap-0.5">
            <Move className="h-3 w-3" /> Drag
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-gray-500"
            title="Edit item"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(item);
            }}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(item);
            }}
            title="Delete item"
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-[2px]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {expanded && hasChildren && item.children!.map((child) => (
        <MenuItemRow
          key={child.id}
          item={child}
          depth={depth + 1}
          draggingId={draggingId}
          overId={overId}
          onEdit={onEdit}
          onDelete={onDelete}
          onDragStartRow={onDragStartRow}
          onDragEndRow={onDragEndRow}
          onDragOverRow={onDragOverRow}
          onDragLeaveRow={onDragLeaveRow}
          onDropRow={onDropRow}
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
    mega_type: "categories" as "categories" | "trips" | "activities",
    mega_activity_ids: [] as number[],
    mega_destination_ids: [] as number[],
    mega_trip_ids: [] as number[],
  });

  // Drag & drop reorder state
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);

  // Activity preferences for mega menu
  const [activityPrefs, setActivityPrefs] = useState<ActivityPref[]>([]);
  // Destinations for mega menu
  const [allDestinations, setAllDestinations] = useState<ActivityPref[]>([]);
  // Available trips for specific trips mega menu
  const [allTrips, setAllTrips] = useState<AdminTripOption[]>([]);
  const [tripSearchFilter, setTripSearchFilter] = useState("");

  // Dynamic CMS pages from the database
  const [cmsPages, setCmsPages] = useState<CmsPageOption[]>([]);
  const [activitySearchFilter, setActivitySearchFilter] = useState("");
  const [destinationSearchFilter, setDestinationSearchFilter] = useState("");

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

  // Fetch activity preferences, destinations, trips, and dynamic CMS pages
  useEffect(() => {
    api.get<ActivityPref[]>("/admin/activity-preferences", { per_page: 100 }).then((res) => {
      setActivityPrefs(res.data || []);
    }).catch(() => {});
    api.get<ActivityPref[]>("/admin/destinations", { per_page: 100 }).then((res) => {
      setAllDestinations(res.data || []);
    }).catch(() => {});
    api.get<AdminTripOption[]>("/admin/trips", { per_page: 300 }).then((res) => {
      setAllTrips(res.data || []);
    }).catch(() => {});
    api.get<{ data?: CmsPageOption[] } | CmsPageOption[]>("/admin/pages", { per_page: 100 }).then((res) => {
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray((res.data as { data?: CmsPageOption[] })?.data)
          ? (res.data as { data?: CmsPageOption[] }).data || []
          : [];
      setCmsPages(list);
    }).catch(() => {});
  }, []);

  const allAvailablePages = useMemo(() => {
    const fixed = SITE_PAGES.map((p) => ({ label: p.label, path: p.path, isCms: false }));
    const fixedPaths = new Set(fixed.map((p) => p.path));
    const dynamic = cmsPages
      .filter((p) => p.slug && !fixedPaths.has(`/${p.slug.replace(/^\/+/, "")}`))
      .map((p) => ({
        label: p.title,
        path: `/${p.slug.replace(/^\/+/, "")}`,
        isCms: true,
      }));
    return [...fixed, ...dynamic];
  }, [cmsPages]);

  /* ── Menu handlers ── */
  const handleMenuSubmit = async () => {
    if (!menuForm.name.trim()) { toast.error("Name is required"); return; }
    setIsSubmitting(true);
    try {
      if (editingMenu) {
        await api.put(`/admin/menus/${editingMenu.id}`, menuForm);
        toast.success("Menu updated");
      } else {
        await api.post("/admin/menus", menuForm);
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

  /* ── Menu Item handlers ── */
  const openAddItem = (parentId: number = 0) => {
    setEditingItem(null);
    setItemForm({
      label: "",
      url: "",
      target: "_self",
      icon: "",
      type: "page",
      reference_id: "",
      parent_id: String(parentId),
      is_active: true,
      sort_order: 0,
      mega_type: "activities",
      mega_activity_ids: [],
      mega_destination_ids: [],
      mega_trip_ids: [],
    });
    setTripSearchFilter("");
    setActivitySearchFilter("");
    setDestinationSearchFilter("");
    setItemModalOpen(true);
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item);
    const isTrips = item.mega_config?.mega_type === "trips" ||
      ((item.mega_config?.trip_ids?.length || 0) > 0 &&
       !(item.mega_config?.activity_preference_ids?.length) &&
       !(item.mega_config?.destination_ids?.length));
    const isActivities = item.mega_config?.mega_type === "activities";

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
      mega_type: isActivities ? "activities" : isTrips ? "trips" : "categories",
      mega_activity_ids: item.mega_config?.activity_preference_ids || [],
      mega_destination_ids: item.mega_config?.destination_ids || [],
      mega_trip_ids: item.mega_config?.trip_ids || [],
    });
    setTripSearchFilter("");
    setActivitySearchFilter("");
    setDestinationSearchFilter("");
    setItemModalOpen(true);
  };

  const handleItemSubmit = async () => {
    if (!itemForm.label.trim()) { toast.error("Label is required"); return; }
    if (itemForm.type === "page" && !itemForm.url) { toast.error("Please select a page from the dropdown"); return; }
    if (itemForm.type === "custom" && !itemForm.url?.trim()) { toast.error("URL is required for custom link"); return; }
    if (!selectedMenu) return;
    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        menu_id: selectedMenu.id,
        label: itemForm.label.trim(),
        url: itemForm.url || null,
        target: itemForm.target,
        icon: itemForm.icon || null,
        type: itemForm.type,
        reference_id:
          itemForm.type === "page" || itemForm.type === "custom" || itemForm.type === "mega"
            ? null
            : itemForm.reference_id
              ? Number(itemForm.reference_id)
              : null,
        parent_id: itemForm.parent_id === "0" ? null : Number(itemForm.parent_id),
        is_active: itemForm.is_active,
        sort_order: itemForm.sort_order,
      };
      if (itemForm.type === "mega") {
        payload.mega_config = {
          mega_type: itemForm.mega_type,
          activity_preference_ids:
            itemForm.mega_type === "categories" || itemForm.mega_type === "activities"
              ? itemForm.mega_activity_ids
              : [],
          destination_ids: itemForm.mega_type === "categories" ? itemForm.mega_destination_ids : [],
          trip_ids: itemForm.mega_type === "trips" ? itemForm.mega_trip_ids : [],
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

  /* ── Drag & drop reorder ── */
  const persistOrder = async (items: MenuItem[]) => {
    if (!selectedMenu) return;
    const flat: Array<{ id: number; sort_order: number; parent_id: number | null }> = [];
    const walk = (group: MenuItem[], parentId: number | null) => {
      group.forEach((it, idx) => {
        flat.push({ id: it.id, sort_order: idx, parent_id: parentId });
        if (it.children?.length) walk(it.children, it.id);
      });
    };
    walk(items, null);

    try {
      await api.post("/admin/menus/reorder", { items: flat });
      toast.success("Menu order saved");
      const updated = { ...selectedMenu, items };
      setSelectedMenu(updated);
      fetchMenus();
    } catch (err: unknown) {
      const e = err as { message?: string; errors?: Record<string, string[]> };
      const msg = e?.errors ? Object.values(e.errors).flat().join(", ") : e?.message || "Failed to save order";
      toast.error(msg);
      // Reload the original order so the UI stays in sync with the backend
      await fetchMenuDetail(selectedMenu.id);
    }
  };

  const handleDrop = (e: React.DragEvent, target: MenuItem) => {
    e.preventDefault();
    e.stopPropagation();
    const dragId = draggingId;
    setOverId(null);
    setDraggingId(null);
    if (!dragId || !selectedMenu?.items) return;
    if (dragId === target.id) return;

    const current = cloneItems(selectedMenu.items);
    const dragGroup = findGroup(current, dragId);
    const targetGroup = findGroup(current, target.id);
    if (!dragGroup || !targetGroup) return;

    // Reordering is allowed between siblings (same parent level)
    if (dragGroup.parentId !== targetGroup.parentId) {
      toast.info("To move an item between levels, edit it and choose a different Parent Item.");
      return;
    }

    const siblings = dragGroup.siblings;
    const from = siblings.findIndex((it) => it.id === dragId);
    const to = siblings.findIndex((it) => it.id === target.id);
    if (from < 0 || to < 0) return;

    const [moved] = siblings.splice(from, 1);
    const insertAt = from < to ? to - 1 : to;
    siblings.splice(insertAt, 0, moved);

    void persistOrder(current);
  };

  const handleDragOver = (e: React.DragEvent, item: MenuItem) => {
    if (!draggingId || draggingId === item.id) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";

    // Only show the drop target when the dragged item can be dropped here (same parent level)
    if (!selectedMenu?.items) return;
    const dragItem = findGroup(selectedMenu.items, draggingId);
    const target = findGroup(selectedMenu.items, item.id);
    if (dragItem && target && dragItem.parentId === target.parentId) {
      if (overId !== item.id) setOverId(item.id);
    } else if (overId !== null) {
      setOverId(null);
    }
  };

  const handleDragStart = (e: React.DragEvent, item: MenuItem) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(item.id));
    setDraggingId(item.id);
    setOverId(null);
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
          <p className="text-gray-500 mt-1">
            Manage navigation menus and their items
          </p>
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
                { key: "items", label: "Items", render: (i: Menu) => <Badge variant="secondary">{countAllItems(i.items)} items</Badge> },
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
                    variant={selectedMenu?.id === i.id ? "default" : "outline"}
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => {
                      setSelectedMenu(i);
                      fetchMenuDetail(i.id);
                    }}
                  >
                    Manage Items
                  </Button>
                  <button
                    type="button"
                    title="Edit menu"
                    className="p-1.5 text-gray-400 hover:text-[#136ca7] hover:bg-gray-100 rounded-[2px]"
                    onClick={() => { setEditingMenu(i); setMenuForm({ name: i.name, location: i.location || "", is_active: i.is_active }); setMenuModalOpen(true); }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Delete menu"
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-[2px]"
                    onClick={() => setDeleteMenu(i)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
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
                  <p className="text-sm text-gray-500 mt-0.5">
                    {selectedMenu.location || "No location"} &middot; {countAllItems(selectedMenu.items)} items
                  </p>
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
                        draggingId={draggingId}
                        overId={overId}
                        onEdit={openEditItem}
                        onDelete={setDeleteItem}
                        onDragStartRow={handleDragStart}
                        onDragEndRow={() => { setDraggingId(null); setOverId(null); }}
                        onDragOverRow={handleDragOver}
                        onDragLeaveRow={() => setOverId(null)}
                        onDropRow={handleDrop}
                      />
                    ))}
                  </div>
                )}
                {selectedMenu.items && selectedMenu.items.length > 0 && (
                  <div className="px-4 py-2.5 border-t border-gray-100 text-[11px] text-gray-400 flex items-center gap-1.5">
                    <GripVertical className="h-3.5 w-3.5" />
                    Drag items by the grip handle to reorder — sub-items are reordered within their parent.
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
        {/* Row 1: Type & Target right at the top */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Type *</Label>
            <Select
              value={itemForm.type}
              onValueChange={(v) => {
                const nextType = v as typeof itemForm.type;
                const isPage = nextType === "page";
                const isMega = nextType === "mega";
                const isCustom = nextType === "custom";
                setItemForm({
                  ...itemForm,
                  type: nextType,
                  url: isPage
                    ? (allAvailablePages.some((p) => p.path === itemForm.url) ? itemForm.url : "")
                    : isCustom ? itemForm.url : (isMega ? itemForm.url : ""),
                  reference_id: isPage || isCustom || isMega ? "" : itemForm.reference_id,
                  ...(!isMega ? { mega_activity_ids: [], mega_destination_ids: [], mega_trip_ids: [] } : {}),
                });
              }}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="page">Page (Select from list)</SelectItem>
                <SelectItem value="custom">Custom Link (Enter URL)</SelectItem>
                <SelectItem value="mega">Mega Menu</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="destination">Destination</SelectItem>
                <SelectItem value="country">Country</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Target</Label>
            <Select value={itemForm.target} onValueChange={(v) => setItemForm({ ...itemForm, target: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_self">Same Window (_self)</SelectItem>
                <SelectItem value="_blank">New Window (_blank)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 2: Page selection OR Custom URL */}
        {itemForm.type === "page" ? (
          <div className="space-y-2">
            <Label>Select Page *</Label>
            <Select
              value={itemForm.url}
              onValueChange={(path) => {
                const matched = allAvailablePages.find((p) => p.path === path);
                setItemForm((prev) => ({
                  ...prev,
                  url: path,
                  label: (!prev.label || allAvailablePages.some((p) => p.label === prev.label)) && matched
                    ? matched.label
                    : prev.label,
                }));
              }}
            >
              <SelectTrigger><SelectValue placeholder="Choose a page from list..." /></SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectGroup>
                  <SelectLabel>Fixed Pages</SelectLabel>
                  {SITE_PAGES.map((page) => (
                    <SelectItem key={page.path} value={page.path}>
                      {page.label} ({page.path})
                    </SelectItem>
                  ))}
                </SelectGroup>
                {cmsPages.length > 0 && (
                  <SelectGroup>
                    <SelectLabel>Dynamic CMS Pages</SelectLabel>
                    {cmsPages.map((page) => {
                      const path = `/${page.slug.replace(/^\/+/, "")}`;
                      return (
                        <SelectItem key={path} value={path}>
                          {page.title} ({path})
                        </SelectItem>
                      );
                    })}
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              {itemForm.url ? (
                <>Selected page URL: <code className="font-mono text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">{itemForm.url}</code></>
              ) : (
                "Selecting a page automatically populates the menu URL."
              )}
            </p>
          </div>
        ) : itemForm.type === "custom" ? (
          <div className="space-y-2">
            <Label>URL *</Label>
            <Input
              value={itemForm.url}
              onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })}
              placeholder="https://example.com or /sale"
            />
          </div>
        ) : null}

        {/* Mega menu configuration */}
        {itemForm.type === "mega" && (
          <div className="space-y-4 border border-emerald-100 bg-emerald-50/20 p-4 rounded-lg">
            {/* Mega Menu Type Switcher */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-900">Mega Menu Options</Label>
              <p className="text-xs text-gray-500">Choose the layout and content type for this mega menu:</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setItemForm({ ...itemForm, mega_type: "activities" })}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    itemForm.mega_type === "activities"
                      ? "border-[#32A85A] bg-white ring-2 ring-[#32A85A]/20 shadow-xs"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#32A85A]" />
                    <span className="font-semibold text-sm text-gray-900">1. Activity Preferences</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Show handpicked activities as direct links with images in the mega dropdown.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setItemForm({ ...itemForm, mega_type: "categories" })}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    itemForm.mega_type === "categories"
                      ? "border-[#32A85A] bg-white ring-2 ring-[#32A85A]/20 shadow-xs"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#32A85A]" />
                    <span className="font-semibold text-sm text-gray-900">2. Categories</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Shows activity & destination tabs; dynamically fetches popular trips on hover.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setItemForm({ ...itemForm, mega_type: "trips" })}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    itemForm.mega_type === "trips"
                      ? "border-[#32A85A] bg-white ring-2 ring-[#32A85A]/20 shadow-xs"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#32A85A]" />
                    <span className="font-semibold text-sm text-gray-900">3. Specific Trips</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Handpick specific trips; only displays the added trips directly in the menu.
                  </p>
                </button>
              </div>
            </div>

            {/* Header URL */}
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-600">Header Link URL (optional)</Label>
              <Input
                value={itemForm.url}
                onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })}
                placeholder={itemForm.mega_type === "activities" ? "/activities" : "/trips"}
                className="h-8 text-xs bg-white"
              />
              <p className="text-[11px] text-gray-400">
                Where the top-level menu label navigates when clicked.
              </p>
            </div>

            {/* Type 1 & 2: Activity Preferences configuration */}
            {itemForm.mega_type !== "trips" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-semibold">Activity Preferences</Label>
                    <p className="text-xs text-gray-500">
                      {itemForm.mega_type === "activities"
                        ? "Select the activity preferences to show as direct links in the mega menu."
                        : "Select activities to show in the tabs of this mega menu."}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={itemForm.mega_activity_ids.length > 0 ? "success" : "secondary"}>
                      {itemForm.mega_activity_ids.length} Selected
                    </Badge>
                    <button
                      type="button"
                      onClick={() => setItemForm({ ...itemForm, mega_activity_ids: activityPrefs.map((a) => a.id) })}
                      className="text-xs text-[#32A85A] hover:underline font-medium"
                    >
                      Select all
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() => setItemForm({ ...itemForm, mega_activity_ids: [] })}
                      className="text-xs text-gray-500 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Filter activities */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <Input
                    placeholder="Filter activities..."
                    value={activitySearchFilter}
                    onChange={(e) => setActivitySearchFilter(e.target.value)}
                    className="pl-8 h-8 text-xs bg-white"
                  />
                  {activitySearchFilter && (
                    <button
                      type="button"
                      onClick={() => setActivitySearchFilter("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="border border-gray-200 rounded-lg p-2 max-h-48 overflow-y-auto space-y-1 bg-white">
                  {activityPrefs.length === 0 ? (
                    <p className="text-xs text-gray-400 p-2">No activity preferences found. Create some in Activities first.</p>
                  ) : (
                    activityPrefs
                      .filter((ap) => !activitySearchFilter.trim() || ap.name.toLowerCase().includes(activitySearchFilter.toLowerCase()))
                      .map((ap) => {
                        const isChecked = itemForm.mega_activity_ids.includes(ap.id);
                        return (
                          <label
                            key={ap.id}
                            className={`flex items-center gap-2 p-1.5 rounded cursor-pointer transition-colors text-xs ${
                              isChecked ? "bg-emerald-50/80 border border-emerald-200" : "hover:bg-gray-50 border border-transparent"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setItemForm({ ...itemForm, mega_activity_ids: [...itemForm.mega_activity_ids, ap.id] });
                                } else {
                                  setItemForm({ ...itemForm, mega_activity_ids: itemForm.mega_activity_ids.filter((id) => id !== ap.id) });
                                }
                              }}
                              className="rounded border-gray-300 text-[#32A85A] focus:ring-[#32A85A]"
                            />
                            {ap.image && (
                              <img src={ap.image} alt="" className="w-5 h-5 rounded object-cover" />
                            )}
                            <span className="text-sm text-gray-700 font-medium">{ap.name}</span>
                          </label>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            {/* Destinations Checklist (only for categories) */}
            {itemForm.mega_type === "categories" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-semibold">Destinations</Label>
                    <p className="text-xs text-gray-500">Select the destinations to show in the mega menu dropdown.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={itemForm.mega_destination_ids.length > 0 ? "success" : "secondary"}>
                      {itemForm.mega_destination_ids.length} Selected
                    </Badge>
                    <button
                      type="button"
                      onClick={() => setItemForm({ ...itemForm, mega_destination_ids: allDestinations.map((d) => d.id) })}
                      className="text-xs text-[#32A85A] hover:underline font-medium"
                    >
                      Select all
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() => setItemForm({ ...itemForm, mega_destination_ids: [] })}
                      className="text-xs text-gray-500 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Filter destinations */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <Input
                    placeholder="Filter destinations..."
                    value={destinationSearchFilter}
                    onChange={(e) => setDestinationSearchFilter(e.target.value)}
                    className="pl-8 h-8 text-xs bg-white"
                  />
                  {destinationSearchFilter && (
                    <button
                      type="button"
                      onClick={() => setDestinationSearchFilter("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="border border-gray-200 rounded-lg p-2 max-h-48 overflow-y-auto space-y-1 bg-white">
                  {allDestinations.length === 0 ? (
                    <p className="text-xs text-gray-400 p-2">No destinations found. Create some in Destinations first.</p>
                  ) : (
                    allDestinations
                      .filter((d) => !destinationSearchFilter.trim() || d.name.toLowerCase().includes(destinationSearchFilter.toLowerCase()))
                      .map((dest) => {
                        const isChecked = itemForm.mega_destination_ids.includes(dest.id);
                        return (
                          <label
                            key={dest.id}
                            className={`flex items-center gap-2 p-1.5 rounded cursor-pointer transition-colors text-xs ${
                              isChecked ? "bg-emerald-50/80 border border-emerald-200" : "hover:bg-gray-50 border border-transparent"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setItemForm({ ...itemForm, mega_destination_ids: [...itemForm.mega_destination_ids, dest.id] });
                                } else {
                                  setItemForm({ ...itemForm, mega_destination_ids: itemForm.mega_destination_ids.filter((id) => id !== dest.id) });
                                }
                              }}
                              className="rounded border-gray-300 text-[#32A85A] focus:ring-[#32A85A]"
                            />
                            <span className="text-sm text-gray-700 font-medium">{dest.name}</span>
                          </label>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            {/* Type 3: Specific Trips configuration */}
            {itemForm.mega_type === "trips" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-semibold">Select Specific Trips</Label>
                    <p className="text-xs text-gray-500">Pick the trips to show in this mega menu (only these added trips will show).</p>
                  </div>
                  <Badge variant={itemForm.mega_trip_ids.length > 0 ? "success" : "secondary"}>
                    {itemForm.mega_trip_ids.length} Selected {itemForm.mega_trip_ids.length > 9 ? "(Max 9 recommended)" : ""}
                  </Badge>
                </div>

                {/* Selected trips chips */}
                {itemForm.mega_trip_ids.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 p-2 bg-white rounded border border-gray-200 max-h-24 overflow-y-auto">
                    {itemForm.mega_trip_ids.map((id) => {
                      const trip = allTrips.find((t) => t.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200"
                        >
                          <span className="truncate max-w-[180px]">{trip?.title || `Trip #${id}`}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setItemForm({
                                ...itemForm,
                                mega_trip_ids: itemForm.mega_trip_ids.filter((tid) => tid !== id),
                              })
                            }
                            className="text-emerald-600 hover:text-emerald-900 ml-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Trip Search filter */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <Input
                    placeholder="Search trips by title..."
                    value={tripSearchFilter}
                    onChange={(e) => setTripSearchFilter(e.target.value)}
                    className="pl-8 h-8 text-xs bg-white"
                  />
                  {tripSearchFilter && (
                    <button
                      type="button"
                      onClick={() => setTripSearchFilter("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Trips Checklist */}
                <div className="border border-gray-200 rounded-lg p-2 max-h-56 overflow-y-auto space-y-1 bg-white">
                  {allTrips
                    .filter((t) =>
                      !tripSearchFilter.trim() ||
                      t.title.toLowerCase().includes(tripSearchFilter.toLowerCase()) ||
                      (t.destination?.name && t.destination.name.toLowerCase().includes(tripSearchFilter.toLowerCase()))
                    )
                    .map((trip) => {
                      const isChecked = itemForm.mega_trip_ids.includes(trip.id);
                      return (
                        <label
                          key={trip.id}
                          className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors text-xs ${
                            isChecked
                              ? "bg-emerald-50/80 border border-emerald-200"
                              : "hover:bg-gray-50 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setItemForm({
                                    ...itemForm,
                                    mega_trip_ids: [...itemForm.mega_trip_ids, trip.id],
                                  });
                                } else {
                                  setItemForm({
                                    ...itemForm,
                                    mega_trip_ids: itemForm.mega_trip_ids.filter((id) => id !== trip.id),
                                  });
                                }
                              }}
                              className="rounded border-gray-300 text-[#32A85A] focus:ring-[#32A85A]"
                            />
                            <div className="truncate">
                              <span className="font-medium text-gray-900">{trip.title}</span>
                              {trip.destination?.name && (
                                <span className="ml-2 text-gray-400">({trip.destination.name})</span>
                              )}
                            </div>
                          </div>
                          {trip.default_price ? (
                            <span className="font-semibold text-emerald-700 ml-2 shrink-0">
                              ${trip.default_price.toLocaleString()}
                            </span>
                          ) : null}
                        </label>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Row 3: Label */}
        <div className="space-y-2">
          <Label>Label *</Label>
          <Input
            value={itemForm.label}
            onChange={(e) => setItemForm({ ...itemForm, label: e.target.value })}
            placeholder="Menu item label (e.g. Activities, Destinations, Treks)"
          />
        </div>

        {/* Row 4: Parent & Sort Order */}
        <div className="grid grid-cols-2 gap-4">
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
          <div className="space-y-2">
            <Label>Sort Order</Label>
            <Input
              type="number"
              value={itemForm.sort_order}
              onChange={(e) => setItemForm({ ...itemForm, sort_order: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>

        {/* Row 5: Icon & Reference ID (if applicable) */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Icon</Label>
            <Input
              value={itemForm.icon}
              onChange={(e) => setItemForm({ ...itemForm, icon: e.target.value })}
              placeholder="Icon class or name (optional)"
            />
          </div>
          {itemForm.type !== "custom" && itemForm.type !== "page" && itemForm.type !== "mega" && (
            <div className="space-y-2">
              <Label>Reference ID</Label>
              <Input
                type="number"
                value={itemForm.reference_id}
                onChange={(e) => setItemForm({ ...itemForm, reference_id: e.target.value })}
                placeholder="ID"
              />
            </div>
          )}
        </div>

        {/* Row 6: Active switch */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
          <div>
            <Label className="text-sm font-medium">Active Status</Label>
            <p className="text-xs text-gray-400">Controls whether this menu item is visible on the public site.</p>
          </div>
          <Switch checked={itemForm.is_active} onCheckedChange={(c) => setItemForm({ ...itemForm, is_active: c })} />
        </div>
      </CrudModal>

      <ConfirmDialog open={!!deleteMenu} onOpenChange={(o) => !o && setDeleteMenu(null)} title="Delete Menu"
        description={`Are you sure you want to delete "${deleteMenu?.name}" and all its items?`}
        onConfirm={handleMenuDelete} />

      <ConfirmDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)} title="Delete Menu Item"
        description={`Are you sure you want to delete "${deleteItem?.label}"?${deleteItem?.children?.length ? " Its sub-items will also be deleted." : ""}`}
        onConfirm={handleItemDelete} />
    </div>
  );
}
