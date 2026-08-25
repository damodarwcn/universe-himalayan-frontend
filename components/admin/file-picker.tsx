"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Upload, ImageIcon, Check, X, FolderOpen } from "lucide-react";
import { toast } from "sonner";
import { formatFileSize, getImageUrl } from "@/lib/utils";

interface FileItem {
  id: number;
  original_name: string;
  file_name: string;
  file_url: string;
  file_path?: string;
  mime_type: string;
  file_size: number;
  folder: string | null;
}

interface FilePickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string) => void;
  title?: string;
}

export function FilePicker({ open, onOpenChange, onSelect, title = "Select File" }: FilePickerProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [search, setSearch] = useState("");
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<FileItem[]>("/admin/files", {
        per_page: 50,
        search: search || undefined,
      });
      setFiles(response.data);
    } catch {
      toast.error("Failed to load files");
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (open) {
      fetchFiles();
      setSelectedFile(null);
      setUploadPreview(null);
      setUploadFile(null);
    }
  }, [open, fetchFiles]);

  const handleUpload = async () => {
    if (!uploadFile) return;
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      const response = await api.post<{ file_url?: string; url?: string; file_path?: string }>("/admin/files/upload", fd);
      const fileUrl = response.data.file_url || response.data.url || response.data.file_path || "";
      toast.success("File uploaded successfully");
      onSelect(fileUrl);
      onOpenChange(false);
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setUploadPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (selectedFile) {
      onSelect(selectedFile.file_url || selectedFile.file_path || "");
      onOpenChange(false);
    }
  };

  const isImage = (mime: string) => mime.startsWith("image/");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {/* Upload section */}
        <div className="border border-dashed border-gray-300 rounded-[2px] p-4">
          {uploadPreview ? (
            <div className="relative">
              <img src={uploadPreview} alt="Preview" className="w-full h-40 object-contain rounded-[2px]" />
              <button
                onClick={() => { setUploadPreview(null); setUploadFile(null); }}
                className="absolute top-2 right-2 h-6 w-6 bg-white/90 rounded-full flex items-center justify-center hover:bg-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="mt-3 flex items-center justify-between">
                <div className="text-sm text-gray-600 truncate">{uploadFile?.name}</div>
                <Button size="sm" onClick={handleUpload} disabled={isUploading}>
                  {isUploading ? "Uploading..." : "Upload & Select"}
                </Button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center cursor-pointer py-4">
              <Upload className="h-8 w-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 font-medium">Click to upload a new file</p>
              <p className="text-xs text-gray-400 mt-1">JPEG, PNG, JPG, WebP up to 10MB</p>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
            </label>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Input
            placeholder="Search existing files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Existing files */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#136ca7] border-t-transparent" />
            </div>
          ) : files.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
              <FolderOpen className="h-8 w-8 mb-2" />
              <p className="text-sm">No files found</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {files.map((file) => (
                <button
                  key={file.id}
                  onClick={() => setSelectedFile(selectedFile?.id === file.id ? null : file)}
                  className={`relative group text-left border rounded-[2px] p-2 transition-all ${
                    selectedFile?.id === file.id
                      ? "border-[#136ca7] bg-[#136ca7]/5 ring-1 ring-[#136ca7]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  {isImage(file.mime_type) ? (
                    <div className="aspect-square rounded-[2px] overflow-hidden bg-gray-100 mb-2">
                      <img
                        src={getImageUrl(file.file_url || file.file_path)}
                        alt={file.original_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-square rounded-[2px] bg-gray-100 mb-2 flex items-center justify-center">
                      <ImageIcon className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <p className="text-xs text-gray-700 truncate">{file.original_name}</p>
                  <p className="text-[10px] text-gray-400">{formatFileSize(file.file_size)}</p>
                  {selectedFile?.id === file.id && (
                    <div className="absolute top-1 right-1 h-5 w-5 bg-[#136ca7] rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={!selectedFile}>
            Select File
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
