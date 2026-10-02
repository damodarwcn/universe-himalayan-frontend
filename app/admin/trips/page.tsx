"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  X,
  Pencil,
  Trash2,
  Eye,
  SlidersHorizontal,
} from "lucide-react";

interface FilterOption {
  id: number;
  name: string;
}

interface Trip {
  id: number;
  title: string;
  slug: string;
  trip_code: string;
  default_price: number;
  discount: number;
  is_active: boolean;
  is_popular: boolean;
  is_bestselling: boolean;
  destination?: { id: number; name: string };
  activity_preferences?: Array<{ id: number; name: string }>;
  activityPreferences?: Array<{ id: number; name: string }>;
  facts?: { difficulty?: string; duration?: string };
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
  const [deleteItem, setDeleteItem] = useState<Trip | null>(null);

  // Available filter options
  const [destinations, setDestinations] = useState<FilterOption[]>([]);
  const [activities, setActivities] = useState<FilterOption[]>([]);

  // Filter state
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [destinationId, setDestinationId] = useState<string>("all");
  const [activityId, setActivityId] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [featured, setFeatured] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");

  // Load filter options on mount
  useEffect(() => {
    api
      .get<FilterOption[]>("/admin/destinations", { per_page: 200 })
      .then((res) => setDestinations(res.data || []))
      .catch(() => setDestinations([]));

    api
      .get<FilterOption[]>("/admin/activity-preferences", { per_page: 200 })
      .then((res) => setActivities(res.data || []))
      .catch(() => setActivities([]));
  }, []);

  // Debounce search query to prevent searching on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch trips with all filters
  const fetchTrips = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        per_page: 15,
        page,
        search: search.trim() || undefined,
        destination_id: destinationId !== "all" ? destinationId : undefined,
        activity_preference_id: activityId !== "all" ? activityId : undefined,
        is_active: status === "active" ? "1" : status === "inactive" ? "0" : undefined,
        is_popular: featured === "popular" ? "1" : undefined,
        is_bestselling: featured === "bestselling" ? "1" : undefined,
        difficulty: difficulty !== "all" ? difficulty : undefined,
      };

      const response = await api.get<Trip[]>("/admin/trips", params);
      setTrips(response.data || []);
      setPagination(response.pagination || null);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [page, search, destinationId, activityId, status, featured, difficulty]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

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

  const hasActiveFilters =
    search.trim() !== "" ||
    destinationId !== "all" ||
    activityId !== "all" ||
    status !== "all" ||
    featured !== "all" ||
    difficulty !== "all";

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setDestinationId("all");
    setActivityId("all");
    setStatus("all");
    setFeatured("all");
    setDifficulty("all");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Trips</h1>
            {pagination && (
              <Badge variant="secondary" className="text-xs font-normal">
                {pagination.total} {pagination.total === 1 ? "trip" : "trips"}
              </Badge>
            )}
          </div>
          <p className="text-gray-500 mt-1 text-sm">
            Manage packages, destinations, itineraries, and pricing
          </p>
        </div>
        <Button
          onClick={() => router.push("/admin/trips/create")}
          className="bg-[#136ca7] hover:bg-[#0f5482] text-white shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Create Trip
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-gray-200 rounded-[2px] p-3.5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-700 uppercase tracking-wider">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#136ca7]" />
            <span>Filters & Search</span>
          </div>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 text-xs text-gray-500 hover:text-red-600 gap-1 px-2"
            >
              <RotateCcw className="w-3 h-3" />
              Reset All
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {/* Search Input with Debounce */}
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by title, code..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 pr-8 h-9 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Destination Filter */}
          <div>
            <Select
              value={destinationId}
              onValueChange={(val) => {
                setDestinationId(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Destinations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Destinations</SelectItem>
                {destinations.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Activity Preference Filter */}
          <div>
            <Select
              value={activityId}
              onValueChange={(val) => {
                setActivityId(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Activities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                {activities.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter */}
          <div>
            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Featured / Tags Filter */}
          <div>
            <Select
              value={featured}
              onValueChange={(val) => {
                setFeatured(val);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Highlights" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Highlights</SelectItem>
                <SelectItem value="popular">Popular</SelectItem>
                <SelectItem value="bestselling">Best Selling</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Data Table */}
      <DataTable
        data={trips}
        isLoading={isLoading}
        columns={[
          {
            key: "title",
            label: "Title",
            render: (i: Trip) => (
              <div className="max-w-md py-0.5">
                <Link
                  href={`/admin/trips/${i.id}/edit`}
                  className="font-medium text-gray-900 hover:text-[#136ca7] transition-colors line-clamp-1"
                >
                  {i.title}
                </Link>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
                  <span className="font-mono text-[11px] truncate max-w-[200px]">{i.slug}</span>
                  <a
                    href={`/trips/${i.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-gray-400 hover:text-[#32A85A] transition-colors"
                    title="Preview on live site"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ),
          },
          {
            key: "trip_code",
            label: "Code",
            render: (i: Trip) => (
              <Badge variant="secondary" className="font-mono text-xs">
                {i.trip_code || "-"}
              </Badge>
            ),
          },
          {
            key: "destination",
            label: "Destination",
            render: (i: Trip) =>
              i.destination?.name ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-800">
                  <MapPin className="w-3.5 h-3.5 text-[#32A85A] shrink-0" />
                  {i.destination.name}
                </span>
              ) : (
                <span className="text-gray-400">-</span>
              ),
          },
          {
            key: "activities",
            label: "Activities",
            render: (i: Trip) => {
              const acts = i.activity_preferences || i.activityPreferences || [];
              if (acts.length === 0) return <span className="text-gray-400">-</span>;
              return (
                <div className="flex flex-wrap gap-1 max-w-[200px]">
                  {acts.slice(0, 2).map((a) => (
                    <Badge
                      key={a.id}
                      variant="outline"
                      className="text-[11px] py-0 px-1.5 bg-gray-50 text-gray-700"
                    >
                      {a.name}
                    </Badge>
                  ))}
                  {acts.length > 2 && (
                    <Badge
                      variant="outline"
                      className="text-[10px] py-0 px-1 text-gray-400"
                    >
                      +{acts.length - 2}
                    </Badge>
                  )}
                </div>
              );
            },
          },
          {
            key: "default_price",
            label: "Price",
            render: (i: Trip) => (
              <div>
                <span className="font-semibold text-gray-900">
                  ${i.default_price.toLocaleString()}
                </span>
                {i.discount > 0 && (
                  <span className="ml-1.5 text-xs text-emerald-600 font-medium">
                    -{i.discount}%
                  </span>
                )}
              </div>
            ),
          },
          {
            key: "is_active",
            label: "Status",
            render: (i: Trip) => (
              <Badge variant={i.is_active ? "success" : "secondary"}>
                {i.is_active ? "Active" : "Inactive"}
              </Badge>
            ),
          },
          {
            key: "highlights",
            label: "Highlights",
            render: (i: Trip) => (
              <div className="flex flex-wrap gap-1">
                {i.is_popular && (
                  <Badge variant="default" className="text-[10px] bg-amber-500 hover:bg-amber-600">
                    Popular
                  </Badge>
                )}
                {i.is_bestselling && (
                  <Badge variant="default" className="text-[10px] bg-[#32A85A] hover:bg-[#288849]">
                    Best Selling
                  </Badge>
                )}
                {!i.is_popular && !i.is_bestselling && (
                  <span className="text-gray-400">-</span>
                )}
              </div>
            ),
          },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onEdit={(i) => router.push(`/admin/trips/${i.id}/edit`)}
        onDelete={setDeleteItem}
        actions={(i) => (
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-gray-600 hover:text-[#136ca7]"
              onClick={() => router.push(`/admin/trips/${i.id}/edit`)}
              title="Edit Trip"
            >
              <Pencil className="w-3.5 h-3.5 mr-1" />
              Edit
            </Button>
            <a
              href={`/trips/${i.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-8 px-2 rounded-[2px] text-xs font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              title="View on site"
            >
              <Eye className="w-3.5 h-3.5 mr-1" />
              View
            </a>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-red-500 hover:text-red-700 hover:bg-red-50"
              onClick={() => setDeleteItem(i)}
              title="Delete Trip"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      />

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
