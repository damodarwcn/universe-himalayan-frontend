"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, PhoneCall, CheckCircle2, XCircle, CalendarCheck2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface BookingEnquiry {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  trip_id: number | null;
  trip_name: string | null;
  travel_date: string | null;
  travelers: number;
  message: string | null;
  status: "new" | "contacted" | "confirmed" | "cancelled";
  created_at: string;
}

interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

const STATUS_META: Record<BookingEnquiry["status"], { label: string; badge: "warning" | "secondary" | "success" | "destructive" }> = {
  new: { label: "New", badge: "warning" },
  contacted: { label: "Contacted", badge: "secondary" },
  confirmed: { label: "Confirmed", badge: "success" },
  cancelled: { label: "Cancelled", badge: "destructive" },
};

const FILTERS: Array<{ label: string; value: "" | BookingEnquiry["status"] }> = [
  { label: "All", value: "" },
  { label: "New", value: "new" },
  { label: "Contacted", value: "contacted" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function BookingEnquiriesPage() {
  const [data, setData] = useState<BookingEnquiry[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | BookingEnquiry["status"]>("");
  const [viewItem, setViewItem] = useState<BookingEnquiry | null>(null);
  const [deleteItem, setDeleteItem] = useState<BookingEnquiry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get<BookingEnquiry[]>("/admin/bookings", {
        per_page: 10,
        page,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setData(res.data);
      setPagination(res.pagination || null);
    } catch {
      toast.error("Failed to fetch booking enquiries");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const changeStatus = async (item: BookingEnquiry, status: BookingEnquiry["status"]) => {
    try {
      await api.put(`/admin/bookings/${item.id}`, { status });
      toast.success(`Marked as ${STATUS_META[status].label.toLowerCase()}`);
      setViewItem((v) => (v && v.id === item.id ? { ...v, status } : v));
      await fetchData();
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      toast.error(apiErr?.message || "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/bookings/${deleteItem.id}`);
      toast.success("Booking enquiry deleted");
      setDeleteItem(null);
      await fetchData();
    } catch {
      toast.error("Failed to delete booking enquiry");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (d?: string | null) =>
    d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Flexible";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Enquiries</h1>
          <p className="text-gray-500 mt-1">
            Requests submitted from the public booking page ({pagination?.total || 0} total)
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => {
                setStatusFilter(f.value);
                setPage(1);
              }}
              className={cn(
                "px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors",
                statusFilter === f.value
                  ? "bg-[#136ca7] border-[#136ca7] text-white"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={data}
        isLoading={isLoading}
        columns={[
          {
            key: "full_name",
            label: "Traveler",
            render: (i: BookingEnquiry) => (
              <div>
                <p className="font-medium text-gray-900">{i.full_name}</p>
                <p className="text-xs text-gray-500">{i.email}</p>
                {i.country && <p className="text-xs text-gray-400">{i.country}</p>}
              </div>
            ),
          },
          {
            key: "trip_name",
            label: "Trip",
            render: (i: BookingEnquiry) => (
              <span className="text-sm text-gray-700">{i.trip_name || "-"}</span>
            ),
          },
          {
            key: "travel_date",
            label: "Date",
            render: (i: BookingEnquiry) => <span className="text-sm">{formatDate(i.travel_date)}</span>,
          },
          {
            key: "travelers",
            label: "Pax",
            render: (i: BookingEnquiry) => <span className="text-sm">{i.travelers}</span>,
          },
          {
            key: "status",
            label: "Status",
            render: (i: BookingEnquiry) => (
              <Badge variant={STATUS_META[i.status].badge}>{STATUS_META[i.status].label}</Badge>
            ),
          },
          {
            key: "created_at",
            label: "Received",
            render: (i: BookingEnquiry) => (
              <span className="text-sm text-gray-500">{formatDate(i.created_at)}</span>
            ),
          },
        ]}
        pagination={pagination || undefined}
        onPageChange={setPage}
        onSearch={(q) => {
          setSearch(q);
          setPage(1);
        }}
        searchPlaceholder="Search by name, email or trip..."
        actions={(item) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setViewItem(item)}>
                <Eye className="mr-2 h-4 w-4" /> View Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-gray-400">Set Status</DropdownMenuLabel>
              {item.status !== "contacted" && (
                <DropdownMenuItem onClick={() => changeStatus(item, "contacted")}>
                  <PhoneCall className="mr-2 h-4 w-4" /> Mark Contacted
                </DropdownMenuItem>
              )}
              {item.status !== "confirmed" && (
                <DropdownMenuItem onClick={() => changeStatus(item, "confirmed")}>
                  <CheckCircle2 className="mr-2 h-4 w-4" /> Mark Confirmed
                </DropdownMenuItem>
              )}
              {item.status !== "cancelled" && (
                <DropdownMenuItem onClick={() => changeStatus(item, "cancelled")}>
                  <XCircle className="mr-2 h-4 w-4" /> Mark Cancelled
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteItem(item)}
                className="text-red-600 focus:text-red-600"
              >
                <XCircle className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />

      {/* Details modal */}
      <Dialog open={!!viewItem} onOpenChange={(o) => !o && setViewItem(null)}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#136ca7]/10">
                <CalendarCheck2 className="h-5 w-5 text-[#136ca7]" />
              </div>
              <div>
                <DialogTitle>{viewItem?.full_name}</DialogTitle>
                <DialogDescription className="mt-0.5">Booking request #{viewItem?.id}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {viewItem && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Status</p>
                  <Badge variant={STATUS_META[viewItem.status].badge}>
                    {STATUS_META[viewItem.status].label}
                  </Badge>
                </div>
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Travelers</p>
                  <p className="font-semibold text-gray-900">{viewItem.travelers}</p>
                </div>
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Email</p>
                  <p className="font-medium text-gray-900 break-all">{viewItem.email}</p>
                </div>
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Phone</p>
                  <p className="font-medium text-gray-900">{viewItem.phone || "-"}</p>
                </div>
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Country</p>
                  <p className="font-medium text-gray-900">{viewItem.country || "-"}</p>
                </div>
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Travel Date</p>
                  <p className="font-medium text-gray-900">{formatDate(viewItem.travel_date)}</p>
                </div>
              </div>
              <div className="rounded-[2px] border border-gray-200 p-3">
                <p className="text-xs text-gray-400 mb-1">Requested Trip</p>
                <p className="font-semibold text-gray-900">{viewItem.trip_name || "-"}</p>
              </div>
              {viewItem.message && (
                <div className="rounded-[2px] border border-gray-200 p-3">
                  <p className="text-xs text-gray-400 mb-1">Message</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {viewItem.message}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setViewItem(null)}>
              Close
            </Button>
            {viewItem && viewItem.status === "new" && (
              <Button onClick={() => viewItem && changeStatus(viewItem, "contacted")}>
                <PhoneCall className="mr-1 h-4 w-4" /> Mark Contacted
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Booking Enquiry"
        description={`Are you sure you want to delete the booking request from "${deleteItem?.full_name}"?`}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
