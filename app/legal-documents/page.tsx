import type { Metadata } from "next";
import { FileText, ShieldCheck } from "lucide-react";
import { getLegalDocumentsData } from "@/lib/server-api";
import { CmsPageContent } from "@/components/pages/cms-page-content";
import { LegalDocGallery } from "@/components/pages/legal-doc-gallery";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Legal Documents | Universe Himalayan Treks",
  description:
    "View the official registration, licenses and legal documents of Universe Himalayan Treks Pvt. Ltd.",
};

export default async function LegalDocumentsPage() {
  const { documents, page } = await getLegalDocumentsData();

  const fallbackContent =
    "Universe Himalayan Treks Pvt. Ltd is a fully registered and government-licensed trekking company in Nepal. Below you can view our company registration, tourism department licenses and other official documents.";

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-10">
        {/* Page heading (no banner) */}
        <div className=" mb-5">
          <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
            Official Documents &amp; Licenses
          </h1>
        </div>
        <LegalDocGallery documents={documents} />

        <div className="mt-12 bg-[#073B63] px-6 py-8 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-clash font-bold text-xl text-white">
              Need a copy of a document?
            </h3>
            <p className="text-sm text-white/80">
              Contact our office and we will gladly share any of our registration documents with you.
            </p>
          </div>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#32A85A] hover:bg-[#288849] text-white font-bold text-sm shrink-0 transition-all"
          >
            <FileText className="w-4 h-4" />
            Contact Our Office
          </a>
        </div>
      </section>
    </div>
  );
}
