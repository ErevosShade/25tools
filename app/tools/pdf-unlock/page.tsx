"use client";

import { useState, useCallback, useRef } from "react";
import { PDFDocument } from "pdf-lib";
import { Eye, EyeOff, Lock, Unlock, Upload, Download, FileCheck, AlertCircle } from "lucide-react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const guide = {
  slug: "pdf-unlock",
  steps: [
    "Make sure the document is yours to reproduce and keep the protected original.",
    "Use only a document you can open with your authorized password. Ask the owner for a copy if you lack access.",
    "Review the reading copy for missing text, form fields and links before relying on it.",
  ],
  benefit: "For your own document, keep the protected original and check whether a separate reading copy meets your needs. A rendered copy can lose interactive features.",
  questions: [
    ["Do I need permission to make a copy?", "Only use documents you own or have permission to reproduce."],
    ["What if I cannot open the document?", "Ask its owner for the correct password or an authorized copy. This tool does not recover forgotten passwords."],
    ["Can I still select the text?", "The rebuilt file uses images of the pages, so searchable text may be lost."],
    ["Will interactive fields still work?", "Form controls and clickable links may appear only as part of the page image."],
    ["Why keep the original?", "The original preserves its protections, document structure and interactive elements."],
  ],
  related: ["pdf-metadata-editor", "pdf-watermark", "pdf-page-numbers", "pdf-page-counter", "pdf-merger", "pdf-rotator", "pdf-splitter", "pdf-compressor"],
} satisfies ToolGuide;

export default function PdfUnlockPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [scale, setScale] = useState<number>(2);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const [unlockedUrl, setUnlockedUrl] = useState<string | null>(null);
  const [unlockedSize, setUnlockedSize] = useState<number>(0);
  const [pageCount, setPageCount] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetResult = useCallback(() => {
    setUnlockedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setUnlockedSize(0);
    setPageCount(0);
    setError("");
    setProgress(null);
  }, []);

  const handleFile = useCallback(
    (selected: File | undefined) => {
      if (!selected) return;
      if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
        setError("Please select a valid PDF file.");
        return;
      }
      resetResult();
      setFile(selected);
    },
    [resetResult]
  );

  const handleUnlock = async () => {
    if (!file) return;
    resetResult();
    setLoading(true);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

      const buf = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({
        data: buf,
        password: password || undefined,
      });

      const pdf = await loadingTask.promise;
      const total = pdf.numPages;
      setPageCount(total);
      setProgress({ current: 0, total });

      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= total; i++) {
        const page = await pdf.getPage(i);
        const origViewport = page.getViewport({ scale: 1 });
        const renderViewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

        const imgBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Failed to encode page"))),
            "image/jpeg",
            0.92
          );
        });
        const imgBytes = await imgBlob.arrayBuffer();
        const embeddedImg = await outDoc.embedJpg(imgBytes);

        const outPage = outDoc.addPage([origViewport.width, origViewport.height]);
        outPage.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: origViewport.width,
          height: origViewport.height,
        });

        setProgress({ current: i, total });
      }

      const outBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setUnlockedUrl(url);
      setUnlockedSize(blob.size);
    } catch (err: unknown) {
      const e = err as { name?: string; message?: string };
      if (e?.name === "PasswordException" || e?.message?.toLowerCase().includes("password")) {
        setError("Incorrect or missing password. Please enter the PDF password and try again.");
      } else {
        setError("Failed to unlock PDF. Ensure the file is a valid PDF and the password is correct.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!unlockedUrl || !file) return;
    const a = document.createElement("a");
    a.href = unlockedUrl;
    const baseName = file.name.replace(/\.pdf$/i, "");
    a.download = `${baseName}-unlocked.pdf`;
    a.click();
  };

  return (
    <ToolPageWrapper
      toolName="PDF Password Remover"
      description="Make a reading copy of a document you own and have permission to open. Interactive elements may be lost."
      guide={guide}
    >
      <div className="space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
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
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
          {file ? (
            <div className="space-y-1">
              <p className="font-medium text-foreground">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatBytes(file.size)} — Click or drop another PDF to replace
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                Drop your password-protected PDF here, or click to browse
              </p>
              <p className="text-sm text-muted-foreground">
                Processed 100% locally in your browser — nothing is uploaded
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="pdf-password" className="text-sm font-medium flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-muted-foreground" />
              PDF Password (if required to open)
            </label>
            <div className="relative">
              <input
                id="pdf-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (leave blank for restriction-only)"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && file && !loading) handleUnlock();
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="render-quality" className="text-sm font-medium">
              Output Quality
            </label>
            <select
              id="render-quality"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value={1.5}>Standard (1.5x — Smaller file)</option>
              <option value={2}>High (2x — Recommended)</option>
              <option value={3}>Ultra (3x — Crispest text)</option>
            </select>
          </div>
        </div>

        {/* Action button */}
        <button
          type="button"
          disabled={!file || loading}
          onClick={handleUnlock}
          className={cn(
            "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors",
            !file || loading
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          <Unlock className="w-4 h-4" />
          {loading ? "Unlocking PDF..." : "Unlock & Remove Password"}
        </button>

        {/* Progress */}
        {loading && progress && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Decrypting & rebuilding pages...</span>
              <span>
                {progress.current} / {progress.total}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success & Download */}
        {unlockedUrl && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-3">
              <FileCheck className="w-6 h-6 text-emerald-500 shrink-0" />
              <div>
                <p className="font-medium text-foreground">PDF Unlocked Successfully</p>
                <p className="text-xs text-muted-foreground">
                  {pageCount} {pageCount === 1 ? "page" : "pages"} • {formatBytes(unlockedSize)} • No
                  password required
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Unlocked PDF
            </button>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
