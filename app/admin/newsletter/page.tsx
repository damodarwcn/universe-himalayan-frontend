"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface NewsletterSubscription {
  id: number;
  email: string;
  name: string | null;
  is_active: boolean;
  source: string | null;
  ip_address: string | null;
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

export default function NewsletterSubscriptionsPage() {
  const [data, setData] = useState<NewsletterSubscription[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deleteItem, setDeleteItem] = useState<NewsletterSubscription | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get<NewsletterSubscription[]>("/admin/newsletter-subscriptions", {
        per_page: 10,
        page,
        search: search || undefined,
      });
      setData(res.data);
      setPagination(res.pagination || null);
    } catch {
      toast.error("Failed to fetch newsletter subscriptions");
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await api.get<{ headers: string[]; rows: (string | number)[][] }>(
        "/admin/newsletter-subscriptions/export"
      );
      const { headers, rows } = res.data;

      // Build CSV content
      const csvLines = [headers.join(",")];
      for (const row of rows) {
        const escapedRow = row.map((cell) => {
          const str = String(cell ?? "");
          if (str.includes(",") || str.includes('"') || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        });
        csvLines.push(escapedRow.join(","));
      }
      const csvContent = csvLines.join("\n");

      // Create and download the file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `newsletter-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${rows.length} subscriptions`);
    } catch {
      toast.error("Failed to export subscriptions");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/newsletter-subscriptions/${deleteItem.id}`);
      toast.success("Subscription deleted");
      setDeleteItem(null);
      await fetchData();
    } catch {
      toast.error("Failed to delete subscription");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Newsletter Subscriptions</h1>
          <p className="text-gray-500 mt-1">
            Emails collected from the website footer subscription form ({pagination?.total || 0} total)
          </p>
        </div>
        <Button onClick={handleExport} disabled={isExporting || isLoading}>
          <Download className="h-4 w-4 mr-1" />
          {isExporting ? "Exporting..." : "Export All (CSV)"}
        </Button>
      </div>

      <DataTable
        data={data}
        isLoading={isLoading}
        columns={[
          {
            key: "email",
            label: "Email",
            render: (i: NewsletterSubscription) => (
              <span className="font-medium text-gray-900">{i.email}</span>
            ),
          },
          {
            key: "name",
            label: "Name",
            render: (i: NewsletterSubscription) => i.name || "-",
          },
          {
            key: "source",
            label: "Source",
            render: (i: NewsletterSubscription) => i.source || "-",
          },
          {
            key: "is_active",
            label: "Status",
            render: (i: NewsletterSubscription) => (
              <Badge variant={i.is_active ? "success" : "secondary"}>
                {i.is_active ? "Active" : "Inactive"}
              </Badge>
            ),
          },
          {
            key: "created_at",
            label: "Subscribed At",
            render: (i: NewsletterSubscription) => (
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
        searchPlaceholder="Search by email or name..."
        onDelete={setDeleteItem}
      />

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete Subscription"
        description={`Are you sure you want to delete the subscription for "${deleteItem?.email}"?`}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
