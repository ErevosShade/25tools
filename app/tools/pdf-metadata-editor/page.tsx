"use client";

import { useState, useCallback, useRef } from "react";
import { PDFDocument } from "pdf-lib";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

interface PdfMeta {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
}

const guide = {
  slug: "pdf-metadata-editor",
  steps: [
    "Open your PDF and inspect the current document properties.",
    "Change the fields you want, or clear a value that should no longer appear.",
    "Select Save Metadata & Download PDF. Reopen the copy to verify its properties.",
  ],
  benefit: "Correct the title or author that a PDF viewer displays without rebuilding the document in its original editor.",
  questions: [
    ["Which fields can I edit?", "The panel includes title, author, subject, keywords, creator and producer."],
    ["Will changing the title rename the file?", "The title is stored inside the PDF. A filename is a separate property."],
    ["How do I remove an outdated author?", "Clear the author field, save a copy and reopen it to inspect the value."],
    ["Will this remove names printed on a page?", "Page content stays in place. Editing properties does not redact visible text."],
    ["Does clearing the fields remove every hidden detail?", "The panel covers selected document properties. It is not a full document sanitization check."],
  ],
  related: ["pdf-watermark", "pdf-page-numbers", "pdf-page-counter", "pdf-merger", "pdf-rotator", "pdf-splitter", "pdf-compressor"],
} satisfies ToolGuide;

export default function PdfMetadataEditorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<PdfMeta>({
    title: "",
    author: "",
    subject: "",
    keywords: "",
    creator: "",
    producer: "",
  });
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback(async (incoming: File) => {
    if (incoming.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }
    setError("");
    setSuccessMsg("");
    try {
      const buf = await incoming.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setFile(incoming);
      setMeta({
        title: doc.getTitle() ?? "",
        author: doc.getAuthor() ?? "",
        subject: doc.getSubject() ?? "",
        keywords: doc.getKeywords() ?? "",
        creator: doc.getCreator() ?? "",
        producer: doc.getProducer() ?? "",
      });
    } catch {
      setError("Could not read PDF metadata.");
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
    },
    [loadFile]
  );

  const handleSave = useCallback(async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      doc.setTitle(meta.title);
      doc.setAuthor(meta.author);
      doc.setSubject(meta.subject);
      doc.setKeywords(
        meta.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
      );
      doc.setCreator(meta.creator);
      doc.setProducer(meta.producer);

      const bytes = await doc.save();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name.replace(/\.pdf$/i, "")}-metadata.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setSuccessMsg("Updated PDF metadata and started download.");
    } catch {
      setError("Failed to update PDF metadata. Ensure the file is not password-protected.");
    } finally {
      setLoading(false);
    }
  }, [file, meta]);

  const fields: { key: keyof PdfMeta; label: string; placeholder: string }[] = [
    { key: "title", label: "Title", placeholder: "Document title" },
    { key: "author", label: "Author", placeholder: "Author name" },
    { key: "subject", label: "Subject", placeholder: "Document subject" },
    { key: "keywords", label: "Keywords", placeholder: "keyword1, keyword2, ..." },
    { key: "creator", label: "Creator", placeholder: "Creating application" },
    { key: "producer", label: "Producer", placeholder: "PDF producer" },
  ];

  return (
    <ToolPageWrapper
      toolName="PDF Metadata Editor"
      description="View and edit PDF document properties (Title, Author, Subject, Keywords, Creator, Producer) in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        {!file ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload PDF file"
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            className={cn(
              "flex flex-col items-center justify-center gap-2 px-4 text-center",
              "w-full h-36 rounded-[10px] border-2 border-dashed",
              "cursor-pointer select-none transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2",
              isDragging
                ? "border-[#0A0A0A] bg-[#F5F5F5]"
                : "border-[#D0D0D0] hover:border-[#0A0A0A] hover:bg-[#F5F5F5]"
            )}
          >
            <svg className="w-7 h-7 text-[#6B6B6B]" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 3h11l7 7v15a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" />
              <polyline points="16 3 16 10 23 10" />
            </svg>
            <p className="text-[13px] font-[500] text-[#0A0A0A] m-0">
              {isDragging ? "Drop PDF here" : "Drag & drop or click to upload PDF"}
            </p>
            <p className="text-[11px] text-[#6B6B6B] m-0">PDF only — 100% client-side, no size limit</p>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
              className="sr-only"
              tabIndex={-1}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[8px]">
              <div className="flex flex-col gap-0.5 min-w-0">
                <p className="text-[13px] font-[500] text-[#0A0A0A] m-0 truncate">{file.name}</p>
                <p className="text-[11px] text-[#6B6B6B] m-0">
                  {file.size < 1024 ? `${file.size} B` : file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / (1024 * 1024)).toFixed(2)} MB`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); setError(""); setSuccessMsg(""); }}
                className="text-[12px] text-[#6B6B6B] hover:text-[#0A0A0A] underline underline-offset-2 shrink-0"
              >
                Change file
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fields.map(({ key, label, placeholder }) => (
                <div key={key} className="flex flex-col gap-1">
                  <label htmlFor={`meta-${key}`} className="text-[12px] font-[500] text-[#0A0A0A]">
                    {label}
                  </label>
                  <input
                    id={`meta-${key}`}
                    type="text"
                    value={meta[key]}
                    onChange={(e) => setMeta((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[500] hover:bg-[#262626] disabled:opacity-50 transition-colors"
            >
              {loading ? "Saving..." : "Save Metadata & Download PDF"}
            </button>
          </div>
        )}

        {error && (
          <p className="text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-[8px] px-3 py-2 m-0">
            {error}
          </p>
        )}
        {successMsg && (
          <p className="text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[8px] px-3 py-2 m-0">
            {successMsg}
          </p>
        )}
      </div>
    </ToolPageWrapper>
  );
}
