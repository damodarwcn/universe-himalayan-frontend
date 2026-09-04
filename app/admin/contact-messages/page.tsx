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
import {
  MoreHorizontal,
  Eye,
  Mail,
  MailOpen,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ContactMessage {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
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

const FILTERS = [
  { label: "All", value: "" },
  { label: "Unread", value: "unread" },
  { label: "Read", value: "read" },
];

export default function ContactMessagesPage() {
  const [data, setData] = useState<ContactMessage[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("");
  const [viewItem, setViewItem] = useState<ContactMessage | null>(null);
  const [deleteItem, setDeleteItem] = useState<ContactMessage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get<ContactMessage[]>("/admin/contact-messages", {
        per_page: 10,
        page,
        search: search || undefined,
        is_read: readFilter ? (readFilter === "read" ? "1" : "0") : undefined,
      });
      setData(res.data);
      setPagination(res.pagination || null);
    } catch {
      toast.error("Failed to fetch contact messages");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, readFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleRead = async (item: ContactMessage, isRead: boolean) => {
    try {
      await api.put(`/admin/contact-messages/${item.id}`, { is_read: isRead });
      toast.success(isRead ? "Marked as read" : "Marked as unread");
      setViewItem((v) => (v && v.id === item.id ? { ...v, is_read: isRead } : v));
      await fetchData();
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      toast.error(apiErr?.message || "Failed to update message");
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/contact-messages/${deleteItem.id}`);
      toast.success("Message deleted");
      setDeleteItem(null);
      await fetchData();
    } catch {
      toast.error("Failed to delete message");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const unreadCount = data.filter((m) => !m.is_read).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
          <p className="text-gray-500 mt-1">
            Messages submitted from the public contact form ({pagination?.total || 0} total
            {unreadCount > 0 ? ` · ${unreadCount} unread on this page` : ""})
          </p>
        </div>
        <div className="flex items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => {
                setReadFilter(f.value);
                setPage(1);
              }}
              className={cn(
                "px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors",
                readFilter === f.value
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
            label: "Sender",
            render: (i: ContactMessage) => (
              <div className="flex items-center gap-2">
                {!i.is_read && <span className="h-2 w-2 rounded-full bg-[#136ca7] shrink-0" />}
                <div>
                  <p className={cn("text-gray-900", !i.is_read ? "font-semibold" : "font-medium")}>
                    {i.full_name}
                  </p>
                  <p className="text-xs text-gray-500">{i.email}</p>
                </div>
              </div>
            ),
          },
          {
            key: "subject",
            label: "Subject",
            render: (i: ContactMessage) => (
              <span className="text-sm text-gray-700 max-w-[220px] truncate inline-block align-bottom">
                {i.subject || "(no subject)"}
              </span>
            ),
          },
          {
            key: "is_read",
            label: "Status",
            render: (i: ContactMessage) => (
              <Badge variant={i.is_read ? "secondary" : "default"}>
                {i.is_read ? "Read" : "Unread"}
              </Badge>
            ),
          },
          {
            key: "created_at",
            label: "Received",
            render: (i: ContactMessage) => (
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
        searchPlaceholder="Search by name, email or subject..."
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
                <Eye className="mr-2 h-4 w-4" /> View Message
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {!item.is_read ? (
                <DropdownMenuItem onClick={() => toggleRead(item, true)}>
                  <MailOpen className="mr-2 h-4 w-4" /> Mark as Read
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => toggleRead(item, false)}>
                  <Mail className="mr-2 h-4 w-4" /> Mark as Unread
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteItem(item)}
                className="text-red-600 focus:text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />

      {/* Message modal */}
      <Dialog open={!!viewItem} onOpenChange={(o) => !o && setViewItem(null)}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#136ca7]/10">
                <Mail className="h-5 w-5 text-[#136ca7]" />
              </div>
              <div className="min-w-0">
                <DialogTitle>{viewItem?.subject || "Contact Message"}</DialogTitle>
                <DialogDescription className="mt-0.5">
                  From {viewItem?.full_name} · {viewItem?.email}
                  {viewItem?.phone ? ` · ${viewItem.phone}` : ""}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {viewItem && (
            <div className="rounded-[2px] border border-gray-200 bg-gray-50/50 p-4">
              <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                {viewItem.message}
              </p>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setViewItem(null)}>
              Close
            </Button>
            {viewItem && (
              <Button onClick={() => void toggleRead(viewItem, !viewItem.is_read)}>
                {viewItem.is_read ? (
                  <>
                    <Mail className="mr-1 h-4 w-4" /> Mark Unread
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Mark Read
                  </>
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Message"
        description={`Are you sure you want to delete the message from "${deleteItem?.full_name}"?`}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
