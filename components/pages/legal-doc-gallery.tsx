"use client";

import { useEffect, useState } from "react";
import { ZoomIn, X, ExternalLink, FileText } from "lucide-react";
import { LegalDocumentItem } from "@/lib/server-api";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface LegalDocGalleryProps {
  documents: LegalDocumentItem[];
}

export function LegalDocGallery({ documents }: LegalDocGalleryProps) {
  const [selected, setSelected] = useState<LegalDocumentItem | null>(null);
  const [items, setItems] = useState<LegalDocumentItem[]>(documents);

  useEffect(() => {
    // If SSR data is missing due to Vercel being blocked, fetch in browser
    if (!documents || documents.length === 0) {
      api
        .get<LegalDocumentItem[]>("/legal-documents/active")
        .then((res) => {
          const list = Array.isArray(res.data)
            ? res.data
            : (res.data as { data?: LegalDocumentItem[] })?.data || [];
          if (list.length > 0) setItems(list);
        })
        .catch((err) => console.error("Client legal documents fetch error:", err));
    }
  }, [documents]);

  if (items.length === 0) {
    return (
      <div className="bg-white border border-[#E1EFF9] py-16 px-6 text-center space-y-3">
        <div className="w-16 h-16 border border-[#DFF0FA] bg-[#F0F7FB] flex items-center justify-center mx-auto">
          <FileText className="w-7 h-7 text-[#5D7180]" />
        </div>
        <h3 className="font-clash font-bold text-xl text-[#172B3A]">No Documents Yet</h3>
        <p className="text-sm text-[#5D7180] max-w-md mx-auto leading-relaxed">
          Our legal documents will be published here soon. Please check back later or contact us for
          any document requests.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.map((doc) => {
          const image = getImageUrl(doc.document_image);
          return (
            <button
              key={doc.id}
              type="button"
              onClick={() => setSelected(doc)}
              className="group bg-white border border-[#E1EFF9] overflow-hidden text-left hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[9/16] bg-[#F0F7FB] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={doc.title}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-[#03192B]/0 group-hover:bg-[#03192B]/30 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/95 text-[#172B3A] font-bold text-xs">
                    <ZoomIn className="w-3.5 h-3.5" />
                    View Document
                  </span>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-[#E1EFF9]">
                <p className="font-poppins font-semibold text-sm text-[#172B3A] line-clamp-2">
                  {doc.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] bg-[#03192B]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-clash font-bold text-base sm:text-lg text-[#172B3A] pr-4 line-clamp-1">
                {selected.title}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={getImageUrl(selected.document_image)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open
                </a>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close preview"
                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-gray-100 p-4 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImageUrl(selected.document_image)}
                alt={selected.title}
                className="max-w-full max-h-[70vh] object-contain bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
