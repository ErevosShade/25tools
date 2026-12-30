"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, FileUp, Upload, X } from "lucide-react";
import { fileAccept, matchFiles } from "@/lib/file-actions";
import { TOOLS } from "@/lib/tools";
import { prepareHomeFile } from "./useHomeFile";
import { FolderArt } from "./FolderArt";

export function FileDrop() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const match = matchFiles(files);

  function select(list: FileList) {
    const incoming = Array.from(list);
    if (!incoming.length) return;
    const result = matchFiles(incoming);
    setError(result.error ?? "");
    setFiles(result.error ? [] : incoming);
  }

  async function openTool(slug: string) {
    const path = `/tools/${slug}`;
    try {
      const text = match.kind === "image" || match.kind === "pdf" || match.kind === "psd" ? "" : await files[0].text();
      prepareHomeFile(path, files, text);
      router.push(path);
    } catch {
      setError("This file couldn’t be read. Please choose another.");
    }
  }

  return (
    <section className="file-drop" data-dragging={dragging} aria-label="Find tools for a file"
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        select(event.dataTransfer.files);
      }}>
      <input ref={input} type="file" multiple accept={fileAccept} hidden
        onChange={(event) => {
          if (event.target.files) select(event.target.files);
          event.target.value = "";
        }} />
      {files.length ? (
        <>
          <button className="workspace-icon-button reset-drop" type="button" aria-label="Clear selection"
            onClick={() => { setFiles([]); setError(""); }}>
            <X size={17} aria-hidden="true" />
          </button>
          <FileUp size={30} aria-hidden="true" />
          <h2>Choose a tool</h2>
          <p className="drop-name" role="status">{files.length === 1 ? files[0].name : `${files.length} files`}</p>
          <div className="matched-tools">
            {match.slugs?.map((slug) => (
              <button key={slug} type="button" className="workspace-button" onClick={() => openTool(slug)}>
                {TOOLS.find((tool) => tool.slug === slug)?.name} <ArrowRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <FolderArt />
          <h2>{dragging ? "Release to find tools" : "Drop a file here"}</h2>
          <p>We’ll suggest the right tools for it.</p>
          <button type="button" className="workspace-button choose-button" onClick={() => input.current?.click()}>
            <Upload size={16} aria-hidden="true" /> Choose file
          </button>
          {!error && <p className="file-types">JPG, PNG, WebP, PSD, PDF, JSON, CSV, TXT</p>}
        </>
      )}
      {error && <p className="file-error" role="alert">{error}</p>}
    </section>
  );
}
