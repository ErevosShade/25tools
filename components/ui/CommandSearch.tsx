"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { TOOLS } from "@/lib/tools";

const fuse = new Fuse(TOOLS, {
  keys: [
    { name: "name", weight: 0.45 },
    { name: "slug", weight: 0.25 },
    { name: "desc", weight: 0.2 },
    { name: "category", weight: 0.1 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
});

export function CommandSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return TOOLS.slice(0, 10);
    try {
      const fuzzy = fuse.search(q).slice(0, 12).map((r) => r.item);
      if (fuzzy.length > 0) return fuzzy;
    } catch {
      // Fall back to substring search below
    }
    const lower = q.toLowerCase();
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(lower) ||
        t.desc.toLowerCase().includes(lower) ||
        t.category.toLowerCase().includes(lower) ||
        t.slug.toLowerCase().includes(lower)
    ).slice(0, 12);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery("");
            setActiveIndex(0);
          }
          return !prev;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 10);
    return () => clearTimeout(id);
  }, [open]);

  const openModal = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  const navigateTo = (slug: string) => {
    setOpen(false);
    router.push(`/tools/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      navigateTo(results[activeIndex].slug);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="hidden sm:inline-flex items-center gap-2 h-8 px-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-[12px] text-[#6B6B6B] hover:border-[#D4D4D4] hover:text-[#0A0A0A] transition-colors"
        aria-label="Search tools (Ctrl+K)"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="9" cy="9" r="5.5" />
          <line x1="13.5" y1="13.5" x2="17" y2="17" strokeLinecap="round" />
        </svg>
        <span>Search 100 tools…</span>
        <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-[#E5E5E5] rounded text-[#6B6B6B]">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/40 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white border border-[#E5E5E5] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E5E5E5]">
              <svg className="w-4 h-4 text-[#6B6B6B] shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="9" cy="9" r="5.5" />
                <line x1="13.5" y1="13.5" x2="17" y2="17" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search 100+ free tools (e.g. JSON, PDF, Hash, Resize)..."
                className="w-full text-[14px] text-[#0A0A0A] placeholder-[#9CA3AF] bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[11px] font-mono px-1.5 py-0.5 rounded border border-[#E5E5E5] text-[#6B6B6B] hover:text-[#0A0A0A]"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto py-1.5">
              {results.length === 0 ? (
                <p className="px-4 py-8 text-center text-[13px] text-[#6B6B6B]">
                  No tools found for &ldquo;{query}&rdquo;
                </p>
              ) : (
                results.map((tool, idx) => (
                  <button
                    key={tool.slug}
                    type="button"
                    onClick={() => navigateTo(tool.slug)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors ${
                      idx === activeIndex ? "bg-[#F5F5F5]" : "bg-white"
                    }`}
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-[13.5px] font-[500] text-[#0A0A0A] truncate">
                        {tool.name}
                      </p>
                      <p className="text-[12px] text-[#6B6B6B] truncate">{tool.desc}</p>
                    </div>
                    <span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] text-[#6B6B6B]">
                      {tool.category}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
