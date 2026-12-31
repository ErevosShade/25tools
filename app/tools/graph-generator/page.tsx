"use client";

import { useEffect, useRef, useState } from "react";
import { Undo2, Redo2, Expand, Download, Copy } from "lucide-react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { initial, types, importData, type Project } from "./data";
import Editor from "./Editor";
import Settings from "./Settings";
import "./graph.css";

const guide: ToolGuide = {
  slug: "graph-generator",
  steps: [
    "Enter X labels and Y numbers or import a spreadsheet with a header row.",
    "Choose a chart and adjust spacing, colors and titles in the live preview.",
    "Choose a format and download the chart. Save a JSON project to edit it later.",
  ],
  benefit:
    "Prepare a chart for a report or presentation on your device. Your browser keeps the last draft locally. Reset replaces it with the sample.",
  questions: [
    [
      "How do I enter points?",
      "Try 1, 2, 3 for X and 2, 3, 4 for Y. Scatter plots use numeric distances between X values.",
    ],
    [
      "How do I compare datasets?",
      "Add another dataset and enter one value for each X label. Use a bar or line chart to see them together.",
    ],
    [
      "How do I change bar spacing?",
      "Set bar width to zero to control gaps as a percentage of each category. A fixed width leaves the remaining space between groups.",
    ],
    [
      "Can I adjust margins?",
      "Open Margins & canvas and turn off automatic margins. Adjust each side in pixels or link them.",
    ],
    [
      "Which format should I use?",
      "Choose SVG for scalable artwork, PNG for a transparent image or PDF for a printable page. CSV saves the underlying data.",
    ],
  ],
  related: ["csv-to-json", "json-to-csv", "svg-to-png", "color-picker", "contrast-checker"],
};
const key = "griffinkit-graph-v1";
type Preview = { project: Project; svg: Blob; url: string; save: typeof import("./render").save };

export default function GraphPage() {
  const [history, setHistory] = useState({ past: [] as Project[], now: initial, future: [] as Project[] });
  const p = history.now;
  const [advanced, setAdvanced] = useState(false);
  const [preview, setPreview] = useState<Preview>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<Project>();
  const [format, setFormat] = useState("PNG");
  const [scale, setScale] = useState(1);
  const [zoom, setZoom] = useState(100);
  const panel = useRef<HTMLDivElement>(null);
  function change(patch: Partial<Project>) {
    setMessage("");
    setHistory((h) => ({ past: [...h.past.slice(-49), h.now], now: { ...h.now, ...patch }, future: [] }));
  }
  useEffect(() => {
    let now = initial;
    try {
      const raw = localStorage.getItem(key);
      if (raw) now = importData(raw, initial);
    } catch {
      /* Storage may be disabled or contain an old draft. */
    }
    const restore = requestAnimationFrame(() => {
      setHistory((h) => (h.past.length ? h : { past: [], now, future: [] }));
      setReady(true);
    });
    return () => cancelAnimationFrame(restore);
  }, []);
  useEffect(() => {
    if (!ready) return;
    let active = true,
      url = "";
    const timer = setTimeout(async () => {
      try {
        localStorage.setItem(key, JSON.stringify({ graphVersion: 1, project: p }));
        setSaved(p);
      } catch {
        setMessage("Local autosave unavailable.");
      }
      try {
        const { draw, save } = await import("./render");
        if (!active) return;
        const svg = draw(p);
        url = URL.createObjectURL(svg);
        setPreview({ project: p, svg, url, save });
        setError("");
      } catch (e) {
        if (active) {
          setPreview(undefined);
          setError((e as Error).message);
        }
      }
    }, 100);
    return () => {
      active = false;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [p, ready]);
  async function output(kind: string) {
    if (!preview || preview.project !== p) return;
    try {
      setMessage("Preparing…");
      await preview.save(p, preview.svg, preview.url, kind, scale);
      setMessage(kind === "Copy" ? "Copied PNG" : "Download ready");
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  const { past, future } = history;
  return (
    <ToolPageWrapper
      toolName="Graph & Chart Generator"
      description="Enter X and Y values, adjust your chart and download it without uploading your data."
      guide={guide}
    >
      <div className="graph">
        <div className="g-toolbar">
          <div className="g-row">
            {types.map((kind) => (
              <button key={kind} aria-pressed={p.kind === kind} onClick={() => change({ kind })}>
                {kind}
              </button>
            ))}
          </div>
          <div className="g-row">
            <button
              aria-label="Undo"
              title="Undo"
              disabled={!past.length}
              onClick={() =>
                setHistory({ past: past.slice(0, -1), now: past[past.length - 1], future: [p, ...future] })
              }
            >
              <Undo2 />
            </button>
            <button
              aria-label="Redo"
              title="Redo"
              disabled={!future.length}
              onClick={() => setHistory({ past: [...past, p], now: future[0], future: future.slice(1) })}
            >
              <Redo2 />
            </button>
            <button
              onClick={() => {
                change(initial);
                setZoom(100);
              }}
            >
              Reset
            </button>
          </div>
        </div>
        <div className="g-layout">
          <div className="g-controls">
            <div className="g-row">
              {["Basic", "Advanced"].map((v, i) => (
                <button key={v} aria-pressed={advanced === !!i} onClick={() => setAdvanced(!!i)}>
                  {v}
                </button>
              ))}
            </div>
            <Editor p={p} change={change} />
            <Settings p={p} advanced={advanced} change={change} />
          </div>
          <div className="g-preview" ref={panel}>
            <div className="g-toolbar">
              <strong>Live preview</strong>
              <div className="g-row">
                <small>
                  {p.width} × {p.height}
                </small>
                <select value={zoom} aria-label="Preview zoom" onChange={(e) => setZoom(+e.target.value)}>
                  {[50, 75, 100, 150, 200].map((n) => (
                    <option key={n} value={n}>
                      {n}%
                    </option>
                  ))}
                </select>
                <button
                  title="Toggle fullscreen"
                  aria-label="Toggle fullscreen"
                  onClick={() =>
                    document.fullscreenElement
                      ? document.exitFullscreen()
                      : panel.current?.requestFullscreen?.()
                  }
                >
                  <Expand />
                </button>
              </div>
            </div>
            <div className="g-stage">
              {preview ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={preview.url}
                  alt={p.title || p.kind + " chart of the entered data"}
                  style={{ width: zoom + "%" }}
                />
              ) : error ? (
                <p role="alert">{error}</p>
              ) : (
                <p>Preparing chart…</p>
              )}
            </div>
            <div className="g-row">
              <select aria-label="Export format" value={format} onChange={(e) => setFormat(e.target.value)}>
                {["PNG", "SVG", "JPG", "PDF", "CSV", "JSON"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <select aria-label="Image resolution" value={scale} onChange={(e) => setScale(+e.target.value)}>
                {[1, 2, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
              <button className="g-download" disabled={preview?.project !== p} onClick={() => output(format)}>
                <Download /> Download
              </button>
              <button disabled={preview?.project !== p} onClick={() => output("Copy")}>
                <Copy /> Copy PNG
              </button>
            </div>
            <small role="status">{message || (saved === p ? "Draft saved locally on this device" : "Saving draft…")}</small>
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
