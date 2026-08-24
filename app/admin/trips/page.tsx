"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, ExternalLink } from "lucide-react";

interface Trip {
  id: number;
  title: string;
  slug: string;
  trip_code: string;
  default_price: number;
  is_active: boolean;
  is_popular: boolean;
  is_bestselling: boolean;
  destination?: { id: number; name: string };
}

interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export default function TripsPage() {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deleteItem, setDeleteItem] = useState<Trip | null>(null);

  const fetchTrips = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<Trip[]>("/admin/trips", { per_page: 15, page, search: search || undefined });
      setTrips(response.data);
      setPagination(response.pagination || null);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchTrips(); }, [fetchTrips]);

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await api.delete(`/admin/trips/${deleteItem.id}`);
      setDeleteItem(null);
      fetchTrips();
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trips</h1>
          <p className="text-gray-500 mt-1">Manage your trips</p>
        </div>
        <Button onClick={() => router.push("/admin/trips/create")}>
          <Plus className="h-4 w-4 mr-1" /> Create Trip
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
        </div>
      ) : (
        <DataTable
          data={trips}
          columns={[
            { key: "title", label: "Title", render: (i: Trip) => <span className="font-medium text-gray-900">{i.title}</span> },
            { key: "trip_code", label: "Code", render: (i: Trip) => <Badge variant="secondary">{i.trip_code}</Badge> },
            { key: "destination", label: "Destination", render: (i: Trip) => i.destination?.name || "-" },
            { key: "default_price", label: "Price", render: (i: Trip) => <span className="font-medium">${i.default_price.toLocaleString()}</span> },
            { key: "is_active", label: "Status", render: (i: Trip) => <Badge variant={i.is_active ? "success" : "secondary"}>{i.is_active ? "Active" : "Inactive"}</Badge> },
            { key: "is_popular", label: "Popular", render: (i: Trip) => i.is_popular ? <Badge>Popular</Badge> : <span className="text-gray-400">-</span> },
          ]}
          pagination={pagination || undefined}
          onPageChange={setPage}
          onSearch={(q) => { setSearch(q); setPage(1); }}
          searchPlaceholder="Search trips..."
          onEdit={(i) => router.push(`/admin/trips/${i.id}/edit`)}
          onDelete={setDeleteItem}
          actions={(i) => (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/trips/${i.id}/edit`)}>
                Edit
              </Button>
            </div>
          )}
        />
      )}

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Trip"
        description={`Are you sure you want to delete "${deleteItem?.title}"? This will permanently remove all associated data.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
