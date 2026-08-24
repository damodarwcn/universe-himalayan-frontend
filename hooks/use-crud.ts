"use client";

import { useState, useEffect, useCallback } from "react";
import { api, type ApiResponse } from "@/lib/api";
import { toast } from "sonner";

interface UseCrudOptions {
  endpoint: string;
  perPage?: number;
}

interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export function useCrud<T extends { id: number }>({ endpoint, perPage = 15 }: UseCrudOptions) {
  const [data, setData] = useState<T[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<T[]>(endpoint, {
        per_page: perPage,
        page,
        search: search || undefined,
      });
      setData(response.data);
      setPagination(response.pagination || null);
    } catch {
      toast.error("Failed to fetch data");
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, perPage, page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const create = async (formData: FormData | Record<string, unknown>): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      await api.post(endpoint, formData);
      toast.success("Created successfully");
      await fetchData();
      return true;
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string[]> };
      if (apiErr.errors) {
        const messages = Object.values(apiErr.errors).flat().join(", ");
        toast.error(messages);
      } else {
        toast.error(apiErr.message || "Failed to create");
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const update = async (id: number, formData: FormData | Record<string, unknown>): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      if (formData instanceof FormData) {
        formData.append("_method", "PUT");
        await api.post(`${endpoint}/${id}`, formData);
      } else {
        await api.put(`${endpoint}/${id}`, formData);
      }
      toast.success("Updated successfully");
      await fetchData();
      return true;
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string[]> };
      if (apiErr.errors) {
        const messages = Object.values(apiErr.errors).flat().join(", ");
        toast.error(messages);
      } else {
        toast.error(apiErr.message || "Failed to update");
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const remove = async (id: number): Promise<boolean> => {
    try {
      await api.delete(`${endpoint}/${id}`);
      toast.success("Deleted successfully");
      await fetchData();
      return true;
    } catch {
      toast.error("Failed to delete");
      return false;
    }
  };

  const handleSearch = (query: string) => {
    setSearch(query);
    setPage(1);
  };

  return {
    data,
    pagination,
    isLoading,
    isSubmitting,
    search,
    page,
    setPage,
    handleSearch,
    fetchData,
    create,
    update,
    remove,
  };
}
