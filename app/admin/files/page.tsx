"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable } from "@/components/admin/data-table";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, FolderOpen, File, Image, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatFileSize } from "@/lib/utils";

interface FileItem {
  id: number;
  original_name: string;
  file_name: string;
  file_url: string;
  mime_type: string;
  file_size: number;
  folder: string | null;
}

interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export default function FileManagerPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteItem, setDeleteItem] = useState<FileItem | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<FileItem[]>("/admin/files", {
        per_page: 20,
        page,
        search: search || undefined,
        folder: currentFolder || undefined,
      });
      setFiles(response.data);
      setPagination(response.pagination || null);
    } catch {
      toast.error("Failed to load files");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, currentFolder]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length) return;
    setIsUploading(true);
    try {
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append("file", file);
        if (currentFolder) fd.append("folder", currentFolder);
        await api.post("/admin/files/upload", fd);
      }
      toast.success(`${fileList.length} file(s) uploaded`);
      fetchFiles();
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await api.delete(`/admin/files/${deleteItem.id}`);
      toast.success("File deleted");
      setDeleteItem(null);
      fetchFiles();
    } catch {
      toast.error("Failed to delete file");
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return <Image className="h-5 w-5 text-green-600" />;
    return <File className="h-5 w-5 text-blue-600" />;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">File Manager</h1>
          <p className="text-gray-500 mt-1">Upload and manage your files</p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search files..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-64"
          />
          <label>
            <input type="file" multiple className="hidden" onChange={handleUpload} />
            <Button asChild disabled={isUploading}>
              <span className="cursor-pointer">
                <Upload className="h-4 w-4 mr-1" />
                {isUploading ? "Uploading..." : "Upload Files"}
              </span>
            </Button>
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
        </div>
      ) : files.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderOpen className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No files found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {files.map((file) => (
            <Card key={file.id} className="group hover:bg-gray-50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    {getFileIcon(file.mime_type)}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{file.original_name}</p>
                      <p className="text-xs text-gray-500">{formatFileSize(file.file_size)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteItem(file)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {file.mime_type.startsWith("image/") && file.file_url && (
                  <div className="mt-3 aspect-video rounded-[2px] overflow-hidden bg-gray-100">
                    <img src={file.file_url} alt={file.original_name} className="w-full h-full object-cover" />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pagination && pagination.last_page > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-500">
            Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total} files
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
              Previous
            </Button>
            <span className="text-sm text-gray-700">Page {page} of {pagination.last_page}</span>
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))} disabled={page === pagination.last_page}>
              Next
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Delete File"
        description={`Are you sure you want to delete "${deleteItem?.original_name}"?`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
