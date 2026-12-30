"use client";

import { useState, useCallback, useRef } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";
import { FileText, Upload, X, Copy, Check, Loader2 } from "lucide-react";

interface PageInfo {
  pageNumber: number;
  widthPt: number;
  heightPt: number;
  widthIn: string;
  heightIn: string;
  widthMm: string;
  heightMm: string;
  orientation: "Portrait" | "Landscape" | "Square";
}

interface PdfInfo {
  fileName: string;
  fileSize: string;
  pageCount: number;
  title: string;
  author: string;
  subject: string;
  creator: string;
  producer: string;
  keywords: string;
  creationDate: string;
  modificationDate: string;
  pages: PageInfo[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const guide = {
  slug: "pdf-page-counter",
  steps: [
    "Choose the PDF you want to inspect.",
    "Read the page total and compare the dimensions listed for each page.",
    "Review the document metadata and select Copy Summary if you need a record.",
  ],
  benefit: "Check page count, dimensions and document properties together before printing or combining files. You can spot a different paper size without opening each page separately.",
  questions: [
    ["Do cover sheets count?", "Every page in the PDF counts, even if it has no printed page number."],
    ["Which units are shown?", "Dimensions are available in points, inches and millimeters."],
    ["Can I find mixed paper sizes?", "Compare the widths and heights in Page Dimensions across the document."],
    ["Why are some metadata fields blank?", "A PDF may have been saved without a title, author or other optional properties."],
    ["Can I share the count without sharing the PDF?", "Copy Summary produces text. Review it for document details before sending."],
  ],
  related: ["pdf-compressor", "pdf-text-extractor", "pdf-to-images", "pdf-splitter", "pdf-merger", "page-trim", "pdf-metadata-editor"],
} satisfies ToolGuide;

export default function PdfPageCounterPage() {
  const [info, setInfo] = useState<PdfInfo | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const inspectPdf = useCallback(async (file: File) => {
    setLoading(true);
    setError("");
    setInfo(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });

      const pdfPages = doc.getPages();
      const pages: PageInfo[] = pdfPages.map((p, idx) => {
        const { width, height } = p.getSize();
        const w = Math.round(width);
        const h = Math.round(height);
        return {
          pageNumber: idx + 1,
          widthPt: w,
          heightPt: h,
          widthIn: (width / 72).toFixed(2),
          heightIn: (height / 72).toFixed(2),
          widthMm: (width * 0.352778).toFixed(1),
          heightMm: (height * 0.352778).toFixed(1),
          orientation: w > h ? "Landscape" : w < h ? "Portrait" : "Square",
        };
      });

      const cDate = doc.getCreationDate();
      const mDate = doc.getModificationDate();

      setInfo({
        fileName: file.name,
        fileSize: formatBytes(file.size),
        pageCount: doc.getPageCount(),
        title: doc.getTitle() || "—",
        author: doc.getAuthor() || "—",
        subject: doc.getSubject() || "—",
        creator: doc.getCreator() || "—",
        producer: doc.getProducer() || "—",
        keywords: doc.getKeywords() || "—",
        creationDate: cDate ? cDate.toLocaleString() : "—",
        modificationDate: mDate ? mDate.toLocaleString() : "—",
        pages,
      });
    } catch {
      setError("Could not inspect this PDF. Please ensure it is a valid PDF file.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFile = useCallback(
    (incoming: File) => {
      if (incoming.type !== "application/pdf" && !incoming.name.toLowerCase().endsWith(".pdf")) {
        setError("Please select a valid PDF file.");
        return;
      }
      inspectPdf(incoming);
    },
    [inspectPdf]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile]
  );

  const copySummary = () => {
    if (!info) return;
    const summary = [
      `File: ${info.fileName} (${info.fileSize})`,
      `Pages: ${info.pageCount}`,
      `Title: ${info.title}`,
      `Author: ${info.author}`,
      `Creator: ${info.creator}`,
      `Producer: ${info.producer}`,
      `Created: ${info.creationDate}`,
      `Modified: ${info.modificationDate}`,
    ].join("\n");
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ToolPageWrapper
      toolName="PDF Page & Info Inspector"
      description="Count PDF pages, inspect page dimensions, and view document metadata instantly in your browser."
      guide={guide}
    >
      <div className="space-y-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
          {info ? (
            <div className="flex items-center justify-center gap-2 text-sm font-medium">
              <FileText className="w-4 h-4 text-primary" />
              <span>{info.fileName}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setInfo(null);
                  setError("");
                }}
                className="p-1 rounded hover:bg-muted"
                aria-label="Clear file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium">Drop a PDF file here or click to browse</p>
              <p className="text-xs text-muted-foreground mt-1">
                100% client-side inspection via pdf-lib
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span>Inspecting PDF document...</span>
          </div>
        )}

        {info && (
          <div className="space-y-6">
            {/* Highlight cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">Total Pages</p>
                <p className="text-2xl font-bold mt-1">{info.pageCount}</p>
              </div>
              <div className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">File Size</p>
                <p className="text-2xl font-bold mt-1">{info.fileSize}</p>
              </div>
              <div className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">First Page</p>
                <p className="text-sm font-semibold mt-2">
                  {info.pages[0]
                    ? `${info.pages[0].widthIn} × ${info.pages[0].heightIn} in`
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">Orientation</p>
                <p className="text-sm font-semibold mt-2">
                  {info.pages[0]?.orientation || "—"}
                </p>
              </div>
            </div>

            {/* Metadata */}
            <div className="rounded-xl border bg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Document Metadata</h2>
                <button
                  type="button"
                  onClick={copySummary}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-muted transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy Summary"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  ["Title", info.title],
                  ["Author", info.author],
                  ["Subject", info.subject],
                  ["Keywords", info.keywords],
                  ["Creator", info.creator],
                  ["Producer", info.producer],
                  ["Created", info.creationDate],
                  ["Modified", info.modificationDate],
                ].map(([label, val]) => (
                  <div key={label} className="flex flex-col border-b pb-2">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <span className="font-medium break-words">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Per-page dimensions */}
            <div className="rounded-xl border bg-card overflow-hidden">
              <div className="px-5 py-3 border-b">
                <h2 className="text-sm font-semibold">Page Dimensions</h2>
              </div>
              <div className="max-h-72 overflow-y-auto overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-xs text-muted-foreground">
                    <tr>
                      <th className="text-left px-4 py-2">Page</th>
                      <th className="text-left px-4 py-2">Points (pt)</th>
                      <th className="text-left px-4 py-2">Inches (in)</th>
                      <th className="text-left px-4 py-2">Millimeters (mm)</th>
                      <th className="text-left px-4 py-2">Orientation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {info.pages.map((p) => (
                      <tr key={p.pageNumber} className="hover:bg-muted/30">
                        <td className="px-4 py-2 font-medium">{p.pageNumber}</td>
                        <td className="px-4 py-2 font-mono text-xs">
                          {p.widthPt} × {p.heightPt}
                        </td>
                        <td className="px-4 py-2 font-mono text-xs">
                          {p.widthIn} × {p.heightIn}
                        </td>
                        <td className="px-4 py-2 font-mono text-xs">
                          {p.widthMm} × {p.heightMm}
                        </td>
                        <td className="px-4 py-2 text-xs">{p.orientation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
