"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Folder,
  Image as ImageIcon,
  Layers,
  Loader2,
  Search,
  Upload,
  X,
} from "lucide-react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { useHomeFile } from "@/components/tools/useHomeFile";
import {
  canvasToBlob,
  createThumbnailUrl,
  getScaledDimensions,
  OUTPUT_FORMATS,
  renderCompositeCanvasAsync,
  renderLayerCanvasAsync,
  triggerBlobDownload,
  type OutputFormat,
} from "@/lib/psdCanvas";
import {
  sanitizeLayerFilename,
  type ParsedPsdDocument,
  type ParsedPsdLayer,
  type PsdParseMode,
} from "@/lib/psdOps";
import {
  cancelPsdWorker,
  decodePsdLayerInWorker,
  parsePsdInWorker,
} from "@/lib/psdWorkerClient";
import { cn } from "@/lib/utils";

type ActiveTab = "flattened" | "layers";

const MOBILE_HEAVY_THRESHOLD_MB = 40;
const MOBILE_HEAVY_THRESHOLD_BYTES = MOBILE_HEAVY_THRESHOLD_MB * 1024 * 1024;
const DESKTOP_HEAVY_THRESHOLD_MB = 200;
const DESKTOP_HEAVY_THRESHOLD_BYTES = DESKTOP_HEAVY_THRESHOLD_MB * 1024 * 1024;
const PREVIEW_MAX_DIMENSION = 1600;

const CHECKERBOARD_STYLE = {
  backgroundImage:
    "linear-gradient(45deg, rgba(128,128,128,0.12) 25%, transparent 25%), " +
    "linear-gradient(-45deg, rgba(128,128,128,0.12) 25%, transparent 25%), " +
    "linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.12) 75%), " +
    "linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.12) 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
} as const;

const guide = {
  slug: "psd-converter",
  steps: [
    "Drop a .psd or .psb file into the workspace to decode it locally in a background Web Worker.",
    "Pick PNG, JPG, or WebP output and adjust quality, JPG background color, or Max Export Size.",
    "Download the flattened image, or open Layers to preview and export individual layers (decoded on demand in Heavy Mode).",
  ],
  benefit:
    "Convert Adobe Photoshop PSD files to JPG, PNG, or WebP without opening desktop software. Inspect the layer stack, preview individual layers, and export trimmed or canvas-aligned PNG/JPG files locally in your browser.",
  questions: [
    [
      "What is the difference between Standard Mode and Heavy / Mobile Mode?",
      "Standard Mode decodes every layer and thumbnail upfront and lets you toggle layer visibility in the composite. Heavy / Mobile Mode skips upfront layer bitmaps to keep RAM low and decodes an individual layer only when you tap to preview or export it.",
    ],
    [
      "When does Heavy / Mobile Mode activate automatically?",
      "Desktop browsers stay in Standard Mode up to 200 MB and switch to Heavy Mode for larger files. Phones and low-RAM devices (4 GB or less) switch to Heavy Mode above 40 MB. The active mode is shown in the status badge.",
    ],
    [
      "Can I preview and export a specific layer in Heavy Mode?",
      "Yes. Open the Layers tab and click any layer to decode just that layer on demand, inspect its preview, and export it as PNG, JPG, or WebP.",
    ],
    [
      "What does Trimmed vs Full Canvas layer export mean?",
      "Trimmed exports each layer tightly cropped to its own pixel bounds. Full Canvas keeps the document width and height with the layer placed at its original coordinates so exported layers align when stacked.",
    ],
    [
      "Why should I use Max 2048px on a phone?",
      "Mobile browsers cap single canvas surfaces (around 16.7 MP on iOS Safari). Capping large documents at 2048px downscales safely without crashing the browser tab.",
    ],
  ],
  related: [
    "image-converter",
    "image-compressor",
    "image-resizer",
    "image-cropper",
    "svg-to-png",
    "favicon-generator",
    "images-to-pdf",
  ],
} satisfies ToolGuide;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isPsdFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith(".psd") ||
    lower.endsWith(".psb") ||
    file.type === "image/vnd.adobe.photoshop" ||
    file.type === "application/x-photoshop" ||
    file.type === "application/photoshop"
  );
}

function isMobileOrLowRamDevice(): boolean {
  if (typeof window === "undefined") return false;
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const coarsePointer = Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const lowRam = typeof deviceMemory === "number" && deviceMemory <= 4;
  return uaMobile || coarsePointer || lowRam;
}

function selectAutoPsdMode(bytes: number): {
  mode: PsdParseMode;
  badgeLabel: string;
  notice: string;
} {
  if (isMobileOrLowRamDevice() && bytes > MOBILE_HEAVY_THRESHOLD_BYTES) {
    return {
      mode: "heavy",
      badgeLabel: "Heavy Mode · Low-RAM / Mobile",
      notice: `Mobile / low-RAM device with ${formatBytes(bytes)} PSD — Heavy Mode active (layers decode on demand).`,
    };
  }
  if (bytes > DESKTOP_HEAVY_THRESHOLD_BYTES) {
    return {
      mode: "heavy",
      badgeLabel: "Heavy Mode · Large File",
      notice: `Large PSD (${formatBytes(bytes)} > ${DESKTOP_HEAVY_THRESHOLD_MB} MB) — Heavy Mode active (layers decode on demand).`,
    };
  }
  return {
    mode: "standard",
    badgeLabel: "Standard Mode",
    notice: "",
  };
}

export default function PsdConverterPage() {
  const [autoSwitchedNotice, setAutoSwitchedNotice] = useState("");
  const [modeBadgeLabel, setModeBadgeLabel] = useState("Standard Mode");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [psdDoc, setPsdDoc] = useState<ParsedPsdDocument | null>(null);

  const [loading, setLoading] = useState(false);
  const [loadingFileLabel, setLoadingFileLabel] = useState("");
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [loadingStage, setLoadingStage] = useState("");
  const [elapsedMs, setElapsedMs] = useState(0);

  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("flattened");
  const [format, setFormat] = useState<OutputFormat>("image/png");
  const [quality, setQuality] = useState(92);
  const [jpgBackground, setJpgBackground] = useState("#FFFFFF");
  const [maxDimension, setMaxDimension] = useState<number>(0);

  const [useLayerStack, setUseLayerStack] = useState(false);
  const [visibilityOverrides, setVisibilityOverrides] = useState<Record<string, boolean>>({});
  const [compositePreviewUrl, setCompositePreviewUrl] = useState<string | null>(null);
  const [compositeExportInfo, setCompositeExportInfo] = useState<string>("");

  const [layerSearch, setLayerSearch] = useState("");
  const [fullCanvasExport, setFullCanvasExport] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [decodingLayerId, setDecodingLayerId] = useState<string | null>(null);
  const [activeDecodedLayer, setActiveDecodedLayer] = useState<ParsedPsdLayer | null>(null);
  const [layerThumbUrls, setLayerThumbUrls] = useState<Record<string, string>>({});
  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState<string | null>(null);
  const [downloadedLayerId, setDownloadedLayerId] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<string>("");

  const inputRef = useRef<HTMLInputElement>(null);
  const lastFileRef = useRef<File | null>(null);
  const loadSeqRef = useRef(0);
  const urlsToRevokeRef = useRef<string[]>([]);

  const trackUrl = useCallback((url: string | null) => {
    if (url) urlsToRevokeRef.current.push(url);
    return url;
  }, []);

  const revokeAllTrackedUrls = useCallback(() => {
    for (const url of urlsToRevokeRef.current) {
      URL.revokeObjectURL(url);
    }
    urlsToRevokeRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      revokeAllTrackedUrls();
    };
  }, [revokeAllTrackedUrls]);

  useEffect(() => {
    if (!loading) return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 200);
    return () => clearInterval(timer);
  }, [loading]);

  const generateCompositePreview = useCallback(
    async (
      doc: ParsedPsdDocument,
      overrides: Record<string, boolean>,
      forceStack: boolean
    ): Promise<string | null> => {
      if (!forceStack && !doc.compositeRgba) return null;
      const canvas = await renderCompositeCanvasAsync(
        doc,
        overrides,
        forceStack,
        PREVIEW_MAX_DIMENSION
      );
      try {
        const blob = await canvasToBlob(canvas, "image/png", 92, "#FFFFFF");
        return trackUrl(URL.createObjectURL(blob));
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    },
    [trackUrl]
  );

  const generateSelectedLayerPreview = useCallback(
    async (layer: ParsedPsdLayer | undefined, doc: ParsedPsdDocument, fullCanvas: boolean) => {
      if (!layer || !layer.rgba) {
        setSelectedPreviewUrl(null);
        return;
      }
      const canvas = await renderLayerCanvasAsync(
        layer,
        doc.width,
        doc.height,
        fullCanvas,
        PREVIEW_MAX_DIMENSION
      );
      if (!canvas) {
        setSelectedPreviewUrl(null);
        return;
      }
      try {
        const blob = await canvasToBlob(canvas, "image/png", 92, "#FFFFFF");
        setSelectedPreviewUrl(trackUrl(URL.createObjectURL(blob)));
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    },
    [trackUrl]
  );

  const resolveLayerWithPixels = useCallback(
    async (layer: ParsedPsdLayer): Promise<ParsedPsdLayer | null> => {
      if (!layer.hasPixelData) return null;
      if (layer.rgba) return layer;
      if (activeDecodedLayer?.id === layer.id && activeDecodedLayer.rgba) {
        return activeDecodedLayer;
      }
      const decoded = await decodePsdLayerInWorker(layer.id);
      const hydrated: ParsedPsdLayer = {
        ...layer,
        width: decoded.width,
        height: decoded.height,
        rgba: decoded.rgba,
      };
      setActiveDecodedLayer(hydrated);
      if (!layerThumbUrls[layer.id]) {
        const thumbUrl = await createThumbnailUrl(decoded.rgba, decoded.width, decoded.height, 88);
        if (thumbUrl) {
          const tracked = trackUrl(thumbUrl);
          if (tracked) {
            setLayerThumbUrls((prev) => ({ ...prev, [layer.id]: tracked }));
          }
        }
      }
      return hydrated;
    },
    [activeDecodedLayer, layerThumbUrls, trackUrl]
  );

  const loadFile = useCallback(
    async (file: File, explicitMode?: PsdParseMode) => {
      if (!isPsdFile(file)) {
        setError("Please select a valid Adobe Photoshop (.psd or .psb) file.");
        return;
      }

      const seq = ++loadSeqRef.current;
      lastFileRef.current = file;

      let effectiveMode: PsdParseMode = explicitMode ?? "standard";
      let badgeLabel = explicitMode === "heavy" ? "Heavy Mode" : "Standard Mode";
      let autoNotice = "";
      if (!explicitMode) {
        const auto = selectAutoPsdMode(file.size);
        effectiveMode = auto.mode;
        badgeLabel = auto.badgeLabel;
        autoNotice = auto.notice;
      }

      setModeBadgeLabel(badgeLabel);
      setAutoSwitchedNotice(autoNotice);
      setLoading(true);
      setLoadingFileLabel(`${file.name} (${formatBytes(file.size)})`);
      setLoadingPercent(8);
      setLoadingStage("Starting background worker...");
      setElapsedMs(0);
      setError("");
      setCompositeExportInfo("");
      setBatchProgress("");
      setDecodingLayerId(null);
      setActiveDecodedLayer(null);
      revokeAllTrackedUrls();
      setCompositePreviewUrl(null);
      setLayerThumbUrls({});
      setSelectedPreviewUrl(null);

      try {
        const doc = await parsePsdInWorker(file, effectiveMode, (percent, stage) => {
          if (seq !== loadSeqRef.current) return;
          setLoadingPercent(percent);
          setLoadingStage(stage);
        });
        if (seq !== loadSeqRef.current) return;

        setLoadingPercent(94);
        setLoadingStage("Rendering preview canvas...");

        // In Heavy Mode, default oversized dimensions to 2048px to stay safe on mobile canvases.
        if (effectiveMode === "heavy" && Math.max(doc.width, doc.height) > 2048) {
          setMaxDimension(2048);
        }

        const initialForceStack = effectiveMode === "standard" && !doc.hasComposite;
        const compUrl = await generateCompositePreview(doc, {}, initialForceStack);
        if (seq !== loadSeqRef.current) return;

        const exportableLayers = doc.layers.filter(
          (layer) => !layer.isGroup && layer.hasPixelData
        );
        const defaultLayer =
          exportableLayers.find((layer) => !layer.effectiveHidden) ?? exportableLayers[0];

        setLoadingPercent(100);
        setFileName(file.name.replace(/\.(psd|psb)$/i, "") || "artwork");
        setFileSize(file.size);
        setPsdDoc(doc);
        setVisibilityOverrides({});
        setUseLayerStack(initialForceStack);
        setCompositePreviewUrl(compUrl);
        setLayerSearch("");
        setSelectedLayerId(defaultLayer?.id ?? null);
        setActiveTab(
          effectiveMode === "heavy" || doc.hasComposite || exportableLayers.length === 0
            ? "flattened"
            : "layers"
        );
        setLoading(false);

        if (effectiveMode === "standard" && defaultLayer?.rgba) {
          await generateSelectedLayerPreview(defaultLayer, doc, fullCanvasExport);
        }

        // In Standard Mode, generate thumbnails in small batches so multi-layer PSDs stay smooth.
        if (effectiveMode === "standard") {
          const BATCH_SIZE = 3;
          for (let i = 0; i < exportableLayers.length; i += BATCH_SIZE) {
            if (seq !== loadSeqRef.current) return;
            const batch = exportableLayers.slice(i, i + BATCH_SIZE);
            const entries = await Promise.all(
              batch.map(async (layer) => {
                if (!layer.rgba) return null;
                const url = await createThumbnailUrl(layer.rgba, layer.width, layer.height, 88);
                return url ? ([layer.id, trackUrl(url)!] as const) : null;
              })
            );
            if (seq !== loadSeqRef.current) return;
            setLayerThumbUrls((prev) => {
              const next = { ...prev };
              for (const entry of entries) {
                if (entry) next[entry[0]] = entry[1];
              }
              return next;
            });
            if (i + BATCH_SIZE < exportableLayers.length) {
              await new Promise((resolve) => setTimeout(resolve, 0));
            }
          }
        }
      } catch (err) {
        if (seq !== loadSeqRef.current) return;
        setLoading(false);
        setLoadingPercent(0);
        if (err instanceof Error && err.message === "PSD decoding cancelled.") {
          return;
        }
        setPsdDoc(null);
        setError(
          err instanceof Error
            ? err.message
            : "Could not decode this PSD file. Check that it is an uncorrupted .psd or .psb document."
        );
      }
    },
    [
      fullCanvasExport,
      generateCompositePreview,
      generateSelectedLayerPreview,
      revokeAllTrackedUrls,
      trackUrl,
    ]
  );

  useHomeFile(([file]) => {
    if (file) void loadFile(file);
  });

  const handleCancelLoad = () => {
    loadSeqRef.current += 1;
    cancelPsdWorker();
    setLoading(false);
    setLoadingPercent(0);
    setLoadingStage("");
  };

  const handleSwitchMode = (nextMode: PsdParseMode) => {
    if (lastFileRef.current && psdDoc?.mode !== nextMode && !loading) {
      void loadFile(lastFileRef.current, nextMode);
    }
  };

  const rasterLayers = useMemo(() => {
    if (!psdDoc) return [];
    return psdDoc.layers.filter((layer) => !layer.isGroup && layer.hasPixelData);
  }, [psdDoc]);

  const filteredLayers = useMemo(() => {
    if (!psdDoc) return [];
    const term = layerSearch.trim().toLowerCase();
    if (!term) return psdDoc.layers;
    return psdDoc.layers.filter((layer) => layer.name.toLowerCase().includes(term));
  }, [psdDoc, layerSearch]);

  const selectedLayer = useMemo(() => {
    const base = rasterLayers.find((layer) => layer.id === selectedLayerId);
    if (!base) return undefined;
    if (activeDecodedLayer?.id === base.id && activeDecodedLayer.rgba) {
      return activeDecodedLayer;
    }
    return base;
  }, [activeDecodedLayer, rasterLayers, selectedLayerId]);

  const isLayerHidden = useCallback(
    (layer: ParsedPsdLayer) =>
      layer.id in visibilityOverrides ? visibilityOverrides[layer.id] : layer.effectiveHidden,
    [visibilityOverrides]
  );

  const handleToggleLayerVisibility = async (layer: ParsedPsdLayer) => {
    if (!psdDoc || psdDoc.mode === "heavy") return;
    const nextHidden = !isLayerHidden(layer);
    const nextOverrides = { ...visibilityOverrides, [layer.id]: nextHidden };
    setVisibilityOverrides(nextOverrides);
    setUseLayerStack(true);
    const compUrl = await generateCompositePreview(psdDoc, nextOverrides, true);
    setCompositePreviewUrl(compUrl);
  };

  const handleToggleCompositeMode = async (forceStack: boolean) => {
    if (!psdDoc || psdDoc.mode === "heavy") return;
    setUseLayerStack(forceStack);
    const compUrl = await generateCompositePreview(psdDoc, visibilityOverrides, forceStack);
    setCompositePreviewUrl(compUrl);
  };

  const handleSelectLayer = async (layer: ParsedPsdLayer) => {
    if (!psdDoc || layer.isGroup || !layer.hasPixelData) return;
    setSelectedLayerId(layer.id);
    setError("");
    if (layer.rgba) {
      await generateSelectedLayerPreview(layer, psdDoc, fullCanvasExport);
      return;
    }
    setDecodingLayerId(layer.id);
    setSelectedPreviewUrl(null);
    try {
      const hydrated = await resolveLayerWithPixels(layer);
      if (hydrated) {
        await generateSelectedLayerPreview(hydrated, psdDoc, fullCanvasExport);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to decode layer preview.");
    } finally {
      setDecodingLayerId(null);
    }
  };

  const handleOpenLayersTab = async () => {
    setActiveTab("layers");
    if (psdDoc?.mode === "heavy" && selectedLayer && !selectedLayer.rgba && !decodingLayerId) {
      await handleSelectLayer(selectedLayer);
    }
  };

  const handleToggleFullCanvas = async (nextFullCanvas: boolean) => {
    setFullCanvasExport(nextFullCanvas);
    if (psdDoc && selectedLayer?.rgba) {
      await generateSelectedLayerPreview(selectedLayer, psdDoc, nextFullCanvas);
    }
  };

  const formatMeta = OUTPUT_FORMATS[format];

  const exportDims = useMemo(() => {
    if (!psdDoc) return null;
    return getScaledDimensions(psdDoc.width, psdDoc.height, maxDimension || undefined);
  }, [psdDoc, maxDimension]);

  const handleDownloadFlattened = async () => {
    if (!psdDoc) return;
    try {
      setError("");
      const canvas = await renderCompositeCanvasAsync(
        psdDoc,
        visibilityOverrides,
        useLayerStack,
        maxDimension || undefined
      );
      try {
        const blob = await canvasToBlob(canvas, format, quality, jpgBackground);
        triggerBlobDownload(blob, `${fileName}.${formatMeta.ext}`);
        setCompositeExportInfo(
          `Downloaded ${formatMeta.ext.toUpperCase()} (${canvas.width}×${canvas.height}, ${formatBytes(blob.size)})`
        );
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to export image.");
    }
  };

  const handleDownloadLayer = async (layer: ParsedPsdLayer) => {
    if (!psdDoc || !layer.hasPixelData) return;
    try {
      setError("");
      setDecodingLayerId(layer.rgba ? null : layer.id);
      const hydrated = await resolveLayerWithPixels(layer);
      if (!hydrated) return;

      const canvas = await renderLayerCanvasAsync(
        hydrated,
        psdDoc.width,
        psdDoc.height,
        fullCanvasExport,
        maxDimension || undefined
      );
      if (!canvas) return;
      try {
        const blob = await canvasToBlob(canvas, format, quality, jpgBackground);
        const safeName = sanitizeLayerFilename(hydrated.name, hydrated.id);
        triggerBlobDownload(blob, `${fileName}-${safeName}.${formatMeta.ext}`);
        setDownloadedLayerId(hydrated.id);
        setTimeout(() => {
          setDownloadedLayerId((curr) => (curr === hydrated.id ? null : curr));
        }, 1800);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to export layer.");
    } finally {
      setDecodingLayerId(null);
    }
  };

  const handleDownloadAllLayers = async () => {
    if (!psdDoc) return;
    const exportable = filteredLayers.filter((layer) => !layer.isGroup && layer.hasPixelData);
    if (!exportable.length) return;

    for (let i = 0; i < exportable.length; i++) {
      const layer = exportable[i];
      setBatchProgress(`Exporting ${i + 1}/${exportable.length}...`);

      let sourceLayer: ParsedPsdLayer | null = layer;
      if (!layer.rgba) {
        const decoded = await decodePsdLayerInWorker(layer.id);
        sourceLayer = {
          ...layer,
          width: decoded.width,
          height: decoded.height,
          rgba: decoded.rgba,
        };
      }

      const canvas = await renderLayerCanvasAsync(
        sourceLayer,
        psdDoc.width,
        psdDoc.height,
        fullCanvasExport,
        maxDimension || undefined
      );
      if (!canvas) continue;
      try {
        const blob = await canvasToBlob(canvas, format, quality, jpgBackground);
        const safeName = sanitizeLayerFilename(sourceLayer.name, sourceLayer.id);
        triggerBlobDownload(blob, `${fileName}-${safeName}.${formatMeta.ext}`);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
      await new Promise((resolve) => setTimeout(resolve, 140));
    }
    setBatchProgress(`Exported ${exportable.length} layers`);
    setTimeout(() => setBatchProgress(""), 2500);
  };

  return (
    <ToolPageWrapper
      toolName="PSD to JPG & PNG Converter"
      description="Convert Adobe Photoshop PSD files to JPG, PNG, or WebP and preview or export individual layers locally in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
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
            if (e.dataTransfer.files[0]) void loadFile(e.dataTransfer.files[0]);
          }}
          onClick={() => !loading && inputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-7 rounded-[10px] border-2 border-dashed transition-colors text-center",
            loading ? "cursor-wait opacity-75" : "cursor-pointer",
            isDragging ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--line)]"
          )}
        >
          <Upload size={22} className="text-[var(--accent)]" aria-hidden="true" />
          <p className="text-[14px] font-[600] text-[var(--ink)] m-0">
            {loading
              ? `Processing ${loadingFileLabel}...`
              : psdDoc
              ? `Loaded: ${fileName}.psd (${psdDoc.width} × ${psdDoc.height}px) — click or drop another file`
              : "Drop a .psd or .psb file here, or click to browse"}
          </p>
          <p className="text-[12px] text-[var(--muted)] m-0">
            Processed 100% locally in a background Web Worker — no server uploads
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".psd,.psb,image/vnd.adobe.photoshop,application/x-photoshop"
            className="sr-only"
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void loadFile(file);
              e.target.value = "";
            }}
          />
        </div>

        {/* Live Multi-Stage Loading Card */}
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col gap-3 p-4 rounded-[10px] border border-[var(--line)] bg-[var(--rail)]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Loader2 size={16} className="animate-spin text-[var(--accent)] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[13px] font-[650] text-[var(--ink)] m-0 truncate">
                    {loadingStage || "Decoding PSD file..."}
                  </p>
                  <p className="text-[11px] text-[var(--muted)] m-0 truncate">
                    {loadingFileLabel} • Elapsed: {(elapsedMs / 1000).toFixed(1)}s
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCancelLoad}
                className="h-8 px-3 rounded-[7px] border border-[var(--line)] bg-[var(--panel)] text-[12px] font-[600] text-[var(--ink)] hover:bg-[var(--hover)] inline-flex items-center gap-1 shrink-0"
              >
                <X size={13} aria-hidden="true" />
                Cancel
              </button>
            </div>

            <div className="w-full h-2 rounded-full bg-[var(--line)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.max(8, loadingPercent))}%`,
                  background: "var(--brand-gradient)",
                }}
              />
            </div>

            {autoSwitchedNotice && (
              <p className="text-[11px] font-[550] text-[var(--accent)] m-0">
                {autoSwitchedNotice}
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="text-[13px] text-red-600 m-0" role="alert">
            {error}
          </p>
        )}

        {psdDoc && !loading && (
          <>
            {/* Document Summary Strip with Read-Only Mode Status Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-[10px] border border-[var(--line)] bg-[var(--rail)] text-[12px]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--ink)]">
                <span>
                  <strong>{psdDoc.width} × {psdDoc.height}</strong> px
                </span>
                <span className="text-[var(--muted)]">•</span>
                <span>{psdDoc.colorMode} ({psdDoc.bitsPerChannel}-bit)</span>
                <span className="text-[var(--muted)]">•</span>
                <span>
                  {rasterLayers.length} image {rasterLayers.length === 1 ? "layer" : "layers"}
                </span>
                <span className="text-[var(--muted)]">•</span>
                <span>{formatBytes(fileSize)}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!psdDoc.hasComposite && psdDoc.mode === "standard" && (
                  <span className="text-[11px] font-[500] px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    Built from layers
                  </span>
                )}
                <span
                  role="status"
                  className={cn(
                    "text-[11px] font-[600] px-2.5 py-0.5 rounded-full border",
                    psdDoc.mode === "heavy"
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
                  )}
                >
                  {modeBadgeLabel}
                </span>
              </div>
            </div>

            {autoSwitchedNotice && (
              <p className="text-[12px] font-[550] text-[var(--accent)] m-0">
                {autoSwitchedNotice}
              </p>
            )}

            {/* Export Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-[10px] border border-[var(--line)] bg-[var(--paper)]">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[600] text-[var(--muted)]">Output Format</span>
                <select
                  value={format}
                  onChange={(e) => {
                    setFormat(e.target.value as OutputFormat);
                    setCompositeExportInfo("");
                  }}
                  className="h-10 px-3 rounded-[8px] border border-[var(--line)] text-[14px] text-[var(--ink)] bg-[var(--panel)]"
                >
                  {Object.entries(OUTPUT_FORMATS).map(([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[600] text-[var(--muted)]">Max Export Size</span>
                <select
                  value={maxDimension}
                  onChange={(e) => setMaxDimension(Number(e.target.value))}
                  className="h-10 px-3 rounded-[8px] border border-[var(--line)] text-[14px] text-[var(--ink)] bg-[var(--panel)]"
                >
                  <option value={0}>Original ({psdDoc.width}×{psdDoc.height})</option>
                  <option value={2048}>Max 2048px (Mobile safe)</option>
                  <option value={1280}>Max 1280px (Fast / Small)</option>
                </select>
              </label>

              {format !== "image/png" ? (
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-[600] text-[var(--muted)]">
                    Quality ({quality}%)
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="h-10"
                  />
                </label>
              ) : (
                <div className="flex flex-col justify-center gap-1">
                  <span className="text-[12px] font-[600] text-[var(--muted)]">Transparency</span>
                  <span className="text-[13px] text-[var(--ink)]">Preserved (lossless PNG)</span>
                </div>
              )}

              {format === "image/jpeg" ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-[600] text-[var(--muted)]">
                    JPG Background Fill
                  </span>
                  <div className="flex items-center gap-2 h-10">
                    <input
                      type="color"
                      aria-label="JPG background color"
                      value={jpgBackground}
                      onChange={(e) => setJpgBackground(e.target.value)}
                      className="w-10 h-9 p-0.5 rounded-[6px] border border-[var(--line)] bg-[var(--panel)] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setJpgBackground("#FFFFFF")}
                      className="h-8 px-2.5 rounded-[6px] border border-[var(--line)] bg-[var(--panel)] text-[12px] text-[var(--ink)] hover:bg-[var(--hover)]"
                    >
                      White
                    </button>
                    <button
                      type="button"
                      onClick={() => setJpgBackground("#000000")}
                      className="h-8 px-2.5 rounded-[6px] border border-[var(--line)] bg-[var(--panel)] text-[12px] text-[var(--ink)] hover:bg-[var(--hover)]"
                    >
                      Black
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-center gap-1">
                  <span className="text-[12px] font-[600] text-[var(--muted)]">Output Size</span>
                  <span className="text-[13px] text-[var(--ink)]">
                    {exportDims ? `${exportDims.width} × ${exportDims.height} px` : "—"}
                  </span>
                </div>
              )}
            </div>

            {/* Workspace Mode Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2" role="tablist" aria-label="PSD export views">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "flattened"}
                  onClick={() => setActiveTab("flattened")}
                  className={cn(
                    "h-9 px-4 rounded-[8px] text-[13px] font-[600] inline-flex items-center gap-2 border transition-colors",
                    activeTab === "flattened"
                      ? "bg-[#0A0A0A] text-white border-transparent"
                      : "bg-[var(--panel)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--hover)]"
                  )}
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  Flattened Image
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "layers"}
                  onClick={() => void handleOpenLayersTab()}
                  className={cn(
                    "h-9 px-4 rounded-[8px] text-[13px] font-[600] inline-flex items-center gap-2 border transition-colors",
                    activeTab === "layers"
                      ? "bg-[#0A0A0A] text-white border-transparent"
                      : "bg-[var(--panel)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--hover)]"
                  )}
                >
                  <Layers size={15} aria-hidden="true" />
                  Layers ({rasterLayers.length})
                </button>
              </div>

              {activeTab === "flattened" &&
                psdDoc.mode === "standard" &&
                psdDoc.hasComposite &&
                rasterLayers.length > 0 && (
                  <div className="flex items-center gap-2 text-[12px]">
                    <span className="text-[var(--muted)]">Render source:</span>
                    <button
                      type="button"
                      onClick={() => void handleToggleCompositeMode(false)}
                      className={cn(
                        "h-8 px-3 rounded-[7px] border text-[12px] font-[550]",
                        !useLayerStack
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
                      )}
                    >
                      Photoshop Composite
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleCompositeMode(true)}
                      className={cn(
                        "h-8 px-3 rounded-[7px] border text-[12px] font-[550]",
                        useLayerStack
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
                      )}
                    >
                      Layer Visibility Mix
                    </button>
                  </div>
                )}
            </div>

            {/* Tab 1: Flattened Composite */}
            {activeTab === "flattened" && (
              <div className="flex flex-col gap-4">
                <div
                  className="p-4 rounded-[10px] border border-[var(--line)] flex items-center justify-center min-h-[280px] overflow-hidden"
                  style={
                    format === "image/jpeg"
                      ? { backgroundColor: jpgBackground }
                      : CHECKERBOARD_STYLE
                  }
                >
                  {compositePreviewUrl ? (
                    <img
                      src={compositePreviewUrl}
                      alt={`${fileName} flattened PSD preview`}
                      className="max-w-full max-h-[460px] object-contain rounded-[4px]"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-center max-w-[420px]">
                      <p className="text-[13px] text-[var(--muted)] m-0">
                        {psdDoc.mode === "heavy"
                          ? "This PSD was saved without an embedded composite image. Switch to Standard Mode to build the composite from layers, or open the Layers tab to preview individual layers on demand."
                          : "No pixel preview available."}
                      </p>
                      {psdDoc.mode === "heavy" && (
                        <button
                          type="button"
                          onClick={() => handleSwitchMode("standard")}
                          className="h-9 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[600]"
                        >
                          Switch to Standard Mode &amp; Build from Layers
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={!compositePreviewUrl}
                      onClick={() => void handleDownloadFlattened()}
                      className="h-10 px-5 rounded-[8px] bg-[#0A0A0A] text-white text-[13px] font-[600] inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <Download size={15} aria-hidden="true" />
                      Download {formatMeta.ext.toUpperCase()}
                    </button>
                    {compositeExportInfo && (
                      <span className="text-[12px] font-[550] text-[var(--accent)]">
                        {compositeExportInfo}
                      </span>
                    )}
                  </div>
                  {rasterLayers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleOpenLayersTab()}
                      className="h-9 px-3.5 rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[12px] font-[600] text-[var(--ink)] hover:bg-[var(--hover)]"
                    >
                      Inspect {rasterLayers.length} individual layers →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Individual Layer Preview & Export */}
            {activeTab === "layers" && (
              <div className="flex flex-col gap-4">
                {rasterLayers.length === 0 ? (
                  <div className="p-6 rounded-[10px] border border-[var(--line)] bg-[var(--rail)] text-[13px] text-[var(--muted)]">
                    This PSD contains no separate pixel layers (only a flattened composite image).
                  </div>
                ) : (
                  <>
                    {psdDoc.mode === "heavy" && (
                      <div className="px-3.5 py-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--rail)] text-[12px] text-[var(--muted)]">
                        Heavy Mode: layers decode one at a time when you tap to preview or download, keeping memory low.
                      </div>
                    )}

                    {/* Layer toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="relative flex-1 min-w-[210px] max-w-[340px]">
                        <Search
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={layerSearch}
                          onChange={(e) => setLayerSearch(e.target.value)}
                          placeholder="Filter layers by name..."
                          aria-label="Filter layers by name"
                          className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[13px] text-[var(--ink)]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center rounded-[8px] border border-[var(--line)] overflow-hidden text-[12px]">
                          <button
                            type="button"
                            onClick={() => void handleToggleFullCanvas(false)}
                            className={cn(
                              "h-8 px-3 font-[550]",
                              !fullCanvasExport
                                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                : "bg-[var(--panel)] text-[var(--muted)]"
                            )}
                          >
                            Trimmed
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleFullCanvas(true)}
                            className={cn(
                              "h-8 px-3 font-[550] border-l border-[var(--line)]",
                              fullCanvasExport
                                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                : "bg-[var(--panel)] text-[var(--muted)]"
                            )}
                          >
                            Full Canvas
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleDownloadAllLayers()}
                          className="h-9 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[600] inline-flex items-center gap-1.5"
                        >
                          <Download size={14} aria-hidden="true" />
                          {batchProgress ||
                            `Download All (${
                              filteredLayers.filter((l) => !l.isGroup && l.hasPixelData).length
                            })`}
                        </button>
                      </div>
                    </div>

                    {/* Layer stack + Preview Inspector */}
                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-4 items-start">
                      {/* Layer List */}
                      <div className="flex flex-col border border-[var(--line)] rounded-[10px] overflow-hidden max-h-[520px] overflow-y-auto bg-[var(--panel)]">
                        {filteredLayers.map((layer) => {
                          const hidden = isLayerHidden(layer);
                          const isSelected = selectedLayerId === layer.id;
                          const canExport = Boolean(!layer.isGroup && layer.hasPixelData);
                          const thumbUrl = layerThumbUrls[layer.id];
                          const isDecoding = decodingLayerId === layer.id;

                          if (layer.isGroup) {
                            return (
                              <div
                                key={layer.id}
                                style={{ paddingLeft: `${12 + layer.depth * 14}px` }}
                                className="flex items-center gap-2 px-3 py-2 border-b border-[var(--line)] last:border-b-0 bg-[var(--rail)] text-[12px] font-[600] text-[var(--muted)]"
                              >
                                <Folder size={14} aria-hidden="true" />
                                <span className="truncate">{layer.name}</span>
                                {hidden && <span className="ml-auto text-[11px]">Hidden</span>}
                              </div>
                            );
                          }

                          return (
                            <div
                              key={layer.id}
                              style={{ paddingLeft: `${12 + layer.depth * 14}px` }}
                              className={cn(
                                "flex items-center gap-2.5 px-3 py-2.5 border-b border-[var(--line)] last:border-b-0 transition-colors",
                                isSelected ? "bg-[var(--accent-soft)]/50" : "hover:bg-[var(--hover)]/60"
                              )}
                            >
                              {psdDoc.mode === "standard" && (
                                <button
                                  type="button"
                                  onClick={() => void handleToggleLayerVisibility(layer)}
                                  title={hidden ? "Show layer in composite" : "Hide layer in composite"}
                                  aria-label={hidden ? `Show ${layer.name}` : `Hide ${layer.name}`}
                                  className="w-7 h-7 rounded-[6px] border border-[var(--line)] bg-[var(--panel)] inline-flex items-center justify-center shrink-0 text-[var(--muted)] hover:text-[var(--ink)]"
                                >
                                  {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => void handleSelectLayer(layer)}
                                disabled={!canExport}
                                className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                              >
                                <div
                                  className="w-11 h-11 rounded-[6px] border border-[var(--line)] shrink-0 flex items-center justify-center overflow-hidden"
                                  style={CHECKERBOARD_STYLE}
                                >
                                  {isDecoding ? (
                                    <Loader2 size={14} className="animate-spin text-[var(--accent)]" />
                                  ) : thumbUrl ? (
                                    <img
                                      src={thumbUrl}
                                      alt=""
                                      className="max-w-full max-h-full object-contain"
                                    />
                                  ) : canExport ? (
                                    <Layers size={14} className="text-[var(--muted)]" aria-hidden="true" />
                                  ) : (
                                    <span className="text-[10px] text-[var(--muted)]">—</span>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p
                                    className={cn(
                                      "text-[13px] font-[600] truncate m-0",
                                      hidden ? "text-[var(--muted)] line-through" : "text-[var(--ink)]"
                                    )}
                                  >
                                    {layer.name}
                                  </p>
                                  <p className="text-[11px] text-[var(--muted)] m-0 truncate">
                                    {canExport
                                      ? `${layer.width} × ${layer.height}px • ${Math.round(
                                          layer.effectiveOpacity * 100
                                        )}%`
                                      : "Empty / vector adjustment layer"}
                                    {layer.blendMode !== "normal" ? ` • ${layer.blendMode}` : ""}
                                  </p>
                                </div>
                              </button>

                              {canExport && (
                                <button
                                  type="button"
                                  onClick={() => void handleDownloadLayer(layer)}
                                  className="h-8 px-2.5 rounded-[7px] border border-[var(--line)] bg-[var(--panel)] text-[12px] font-[600] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] inline-flex items-center gap-1 shrink-0"
                                >
                                  {downloadedLayerId === layer.id ? (
                                    <>
                                      <Check size={13} aria-hidden="true" />
                                      Saved
                                    </>
                                  ) : (
                                    <>
                                      <Download size={13} aria-hidden="true" />
                                      .{formatMeta.ext}
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Layer Inspector */}
                      <div className="flex flex-col gap-3 p-4 rounded-[10px] border border-[var(--line)] bg-[var(--rail)]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-[650] text-[var(--muted)] uppercase tracking-wider">
                            Layer Preview
                          </span>
                          {selectedLayer && (
                            <span className="text-[11px] text-[var(--muted)]">
                              {fullCanvasExport
                                ? `${psdDoc.width} × ${psdDoc.height}px`
                                : `${selectedLayer.width} × ${selectedLayer.height}px`}
                            </span>
                          )}
                        </div>

                        <div
                          className="min-h-[240px] p-3 rounded-[8px] border border-[var(--line)] flex items-center justify-center overflow-hidden"
                          style={
                            format === "image/jpeg"
                              ? { backgroundColor: jpgBackground }
                              : CHECKERBOARD_STYLE
                          }
                        >
                          {decodingLayerId && selectedLayer?.id === decodingLayerId ? (
                            <div className="flex items-center gap-2 text-[12px] text-[var(--muted)]">
                              <Loader2 size={15} className="animate-spin text-[var(--accent)]" />
                              <span>Decoding layer pixels...</span>
                            </div>
                          ) : selectedPreviewUrl && selectedLayer ? (
                            <img
                              src={selectedPreviewUrl}
                              alt={`${selectedLayer.name} layer preview`}
                              className="max-w-full max-h-[300px] object-contain"
                            />
                          ) : (
                            <span className="text-[12px] text-[var(--muted)]">
                              Select a layer to inspect
                            </span>
                          )}
                        </div>

                        {selectedLayer && (
                          <div className="flex flex-col gap-2 text-[12px] text-[var(--ink)]">
                            <div className="font-[650] truncate">{selectedLayer.name}</div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-[var(--muted)]">
                              <span>Size: {selectedLayer.width} × {selectedLayer.height}px</span>
                              <span>Position: ({selectedLayer.left}, {selectedLayer.top})</span>
                              <span>Opacity: {Math.round(selectedLayer.effectiveOpacity * 100)}%</span>
                              <span>Blend: {selectedLayer.blendMode}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDownloadLayer(selectedLayer)}
                              className="mt-1 h-9 px-4 rounded-[8px] bg-[#0A0A0A] text-white text-[12px] font-[600] inline-flex items-center justify-center gap-1.5"
                            >
                              <Download size={14} aria-hidden="true" />
                              Export Layer as {formatMeta.ext.toUpperCase()}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
