"use client";

import { useState } from "react";
import { FilePicker } from "@/components/admin/file-picker";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, X, ImageIcon } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  accept?: string;
  square?: boolean;
}

export function ImageUpload({ value, onChange, label = "Image", square }: ImageUploadProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {value ? (
        <div className="relative group w-full max-w-xs">
          <div
            className={`${
              square ? "aspect-square h-24" : "aspect-video"
            } rounded-[2px] overflow-hidden border border-gray-200 bg-gray-50`}
          >
            <img src={getImageUrl(value)} alt={label} className="w-full h-full object-cover" />
          </div>
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="h-6 w-6 bg-white/90 rounded-[2px] flex items-center justify-center hover:bg-white text-gray-600"
            >
              <Upload className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="h-6 w-6 bg-white/90 rounded-[2px] flex items-center justify-center hover:bg-white text-red-600"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="w-full max-w-xs border border-dashed border-gray-300 rounded-[2px] p-6 flex flex-col items-center justify-center hover:border-[#136ca7] hover:bg-[#136ca7]/5 transition-colors cursor-pointer"
        >
          <ImageIcon className="h-8 w-8 text-gray-400 mb-2" />
          <p className="text-sm text-gray-600 font-medium">Click to select image</p>
          <p className="text-xs text-gray-400 mt-1">or upload a new one</p>
        </button>
      )}
      <FilePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(url) => onChange(url)}
        title={`Select ${label}`}
      />
    </div>
  );
}
