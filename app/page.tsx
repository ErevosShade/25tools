"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Fuse from "fuse.js";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { TOOLS, TOOL_CATEGORIES, CATEGORY_COUNTS, filterTools, type ToolCategory } from "@/lib/tools";
import { cn } from "@/lib/utils";

type Category = ToolCategory | "All";
const CATEGORIES: Category[] = ["All", ...TOOL_CATEGORIES];

// Pinned popular tools (highest search volume)
const POPULAR_SLUGS = ["jwt-reader", "image-compressor", "pdf-merger", "json-formatter"];

function SearchIcon() {
  return (
    <svg className="w-4 h-4 text-[#6B6B6B] shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="9" r="6" /><line x1="13.5" y1="13.5" x2="17" y2="17" />
    </svg>
  );
}

function ToolIcon({ category }: { category: string }) {
  const cls = "w-5 h-5 text-[#6B6B6B] shrink-0";
  switch (category) {
    case "Developer":         return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="5 7 2 10 5 13" /><polyline points="15 7 18 10 15 13" /><line x1="11" y1="4" x2="9" y2="16" /></svg>;
    case "Security & Crypto": return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" /><path d="M7 9V6a3 3 0 016 0v3" /></svg>;
    case "PDF":               return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 2h8l4 4v12a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" /><polyline points="12 2 12 6 16 6" /><line x1="7" y1="11" x2="13" y2="11" /><line x1="7" y1="14" x2="11" y2="14" /></svg>;
    case "Image & Design":    return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="4" width="16" height="12" rx="2" /><circle cx="7" cy="9" r="1.5" /><polyline points="2 15 7 10 10 13 13 10 18 15" /></svg>;
    case "Text & Writing":    return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="16" y2="6" /><line x1="4" y1="10" x2="14" y2="10" /><line x1="4" y1="14" x2="11" y2="14" /></svg>;
    case "Converter & Data":  return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="4 7 4 4 16 4 16 7" /><line x1="10" y1="4" x2="10" y2="16" /><polyline points="7 13 10 16 13 13" /></svg>;
    case "Date, Time & Math": return <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7" /><polyline points="10 6 10 10 13 12" /></svg>;
    default: return null;
  }
}

function ToolCard({ tool, large = false }: { tool: typeof TOOLS[0]; large?: boolean }) {
  return (
    <Link prefetch={false}
      href={`/tools/${tool.slug}`}
      aria-label={`Open ${tool.name} — free online tool to ${tool.desc.toLowerCase()}`}
      className={cn(
        "group flex flex-col gap-3 bg-white border border-[#E5E5E5] rounded-[12px]",
        large ? "p-5" : "p-4",
        "transition-all duration-150 hover:border-[#0A0A0A] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:-translate-y-0.5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2 focus-visible:rounded-[12px]"
      )}
    >
      <div className="flex items-center gap-2.5">
        <div className={cn(
          "rounded-[8px] bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center shrink-0 transition-colors duration-150 group-hover:bg-[#EFEFEF] group-hover:border-[#D0D0D0]",
          large ? "w-9 h-9" : "w-8 h-8"
        )}>
          <ToolIcon category={tool.category} />
        </div>
        <span className={cn(
          "font-[500] text-[#0A0A0A] leading-snug tracking-[-0.01em] flex-1 min-w-0 truncate",
          large ? "text-[15px]" : "text-[14px]"
        )}>
          {tool.name}
        </span>
        <Badge variant={tool.free ? "free" : "pro"} />
      </div>
      <p className="text-[13px] font-[400] text-[#6B6B6B] leading-snug m-0 max-w-none">
        {tool.desc}
      </p>
      <div className="flex items-center justify-between mt-auto pt-1">
        <span className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.05em] leading-none">
          {tool.category}
        </span>
        <span className="text-[12px] text-[#6B6B6B] group-hover:text-[#0A0A0A] group-hover:translate-x-0.5 transition-all duration-150 leading-none">
          Open →
        </span>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [query,     setQuery]     = useState("");
  const [activeTab, setActiveTab] = useState<Category>("All");
  const [openFaq,   setOpenFaq]   = useState<number | null>(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const tabTools = useMemo(() => filterTools(TOOLS, activeTab, ""), [activeTab]);

  const fuse = useMemo(
    () =>
      new Fuse(tabTools, {
        keys: [
          { name: "name", weight: 0.45 },
          { name: "slug", weight: 0.25 },
          { name: "desc", weight: 0.2 },
          { name: "category", weight: 0.1 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [tabTools]
  );

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return tabTools;
    const fuzzy = fuse.search(q).map((r) => r.item);
    if (fuzzy.length > 0) return fuzzy;
    return filterTools(TOOLS, activeTab, q);
  }, [activeTab, fuse, query, tabTools]);

  const popularTools = POPULAR_SLUGS
    .map((slug) => TOOLS.find((t) => t.slug === slug))
    .filter(Boolean) as typeof TOOLS;

  const isFiltering = query !== "" || activeTab !== "All";

  return (
    <div className="w-full">

      {/* ══ Hero ══════════════════════════════════════════════ */}
      <section className="w-full border-b border-[#D8D3C8] dark:border-[#262626] bg-gradient-to-b from-[#E8E4DC] to-[#EFECE6] dark:from-[#121212] dark:to-[#0A0A0A]" aria-labelledby="hero-heading">
        <div className="mx-auto max-w-3xl px-5 pt-16 sm:pt-20 pb-14 sm:pb-16 flex flex-col items-center text-center gap-5">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8D3C8] dark:border-[#262626] bg-[#F7F5F0] dark:bg-[#141414] px-3.5 py-1.5 text-[12px] font-[500] text-[#1C1917] dark:text-[#FAFAFA] shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>GriffinKit · 100% Free · Client-Side · Zero Secret Leaks</span>
          </div>

          <h1
            id="hero-heading"
            className="text-[clamp(2rem,5vw,3.25rem)] font-[500] text-[#0A0A0A] leading-[1.1] tracking-[-0.03em] text-balance m-0"
          >
            {TOOLS.length}{" "}Client-Side Tools.{" "}
            <span className="text-[#6B6B6B]">Zero Secret Leaks.</span>
          </h1>

          <p className="text-[16px] font-[400] text-[#6B6B6B] leading-relaxed max-w-lg m-0">
            Everything runs locally in your browser. Your tokens, files, and payloads never leave your device—no sign-up, no tracking.
          </p>

          <div className="relative w-full max-w-xl mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center">
              <SearchIcon />
            </div>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActiveTab("All"); }}
              placeholder="Search tools — try 'JWT', 'PDF', 'compress'..."
              aria-label="Search all tools"
              className={cn(
                "w-full h-11 pl-10 pr-12 rounded-[10px]",
                "border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                "text-[14px] font-[400] text-[#0A0A0A] placeholder:text-[#6B6B6B]",
                "outline-none focus:border-[#0A0A0A] focus:ring-2 focus:ring-[#0A0A0A]/10 transition-all duration-150"
              )}
            />
            {!query && (
              <kbd className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 h-5 px-1.5 rounded border border-[#D8D3C8] bg-[#F7F5F0] text-[11px] font-mono text-[#6B6B6B]">
                /
              </kbd>
            )}
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute inset-y-0 right-3 flex items-center text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors duration-100 focus-visible:outline-none"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <line x1="2" y1="2" x2="12" y2="12" /><line x1="12" y1="2" x2="2" y2="12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ══ Bento Trust Strip ═════════════════════════════════ */}
      <section className="border-b border-[#D8D3C8] dark:border-[#262626] bg-[#F7F5F0] dark:bg-[#111111]" aria-label="Privacy guarantees">
        <div className="mx-auto max-w-6xl px-5 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { title: "100% Client-Side", desc: "Runs in browser memory via Web APIs" },
            { title: "Zero Server Uploads", desc: "Files & tokens never leave your device" },
            { title: "Works Offline", desc: "Instant execution with no backend latency" },
            { title: "Free & Open Source", desc: "MIT licensed, no sign-up or ads" },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-0.5 rounded-[10px] border border-[#D8D3C8] dark:border-[#262626] bg-white/80 dark:bg-[#161616] px-3.5 py-2.5"
            >
              <span className="text-[13px] font-[600] text-[#0A0A0A] dark:text-[#FAFAFA] leading-snug">
                {item.title}
              </span>
              <span className="text-[12px] text-[#6B6B6B] leading-snug">
                {item.desc}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ══ Main section ══════════════════════════════════════ */}
      <section className="mx-auto max-w-6xl px-5 py-10" aria-label="Tools directory">

        {/* ── Popular tools (hidden when filtering) ── */}
        {!isFiltering && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.07em] leading-none m-0">
                Popular
              </p>
              <Link prefetch={false}
                href="/tools"
                className="text-[12px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors duration-150 leading-none"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {popularTools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} large />
              ))}
            </div>
          </div>
        )}

        {/* ── Category pills ── */}
        <div
          className="flex gap-2 overflow-x-auto pb-1 mb-6 no-scrollbar"
          role="tablist"
          aria-label="Filter by category"
        >
          {CATEGORIES.map((cat) => {
            const active = activeTab === cat;
            const count = cat === "All" ? TOOLS.length : (CATEGORY_COUNTS[cat] ?? 0);
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                onClick={() => { setActiveTab(cat); setQuery(""); }}
                className={cn(
                  "shrink-0 h-8 px-3.5 rounded-full border text-[13px] font-[500] leading-none transition-all duration-150 inline-flex items-center gap-1.5",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-1",
                  active
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-[#F5F5F5] text-[#6B6B6B] border-[#E5E5E5] hover:text-[#0A0A0A] hover:border-[#D0D0D0]"
                )}
              >
                <span>{cat}</span>
                <span className={cn("text-[11px] tabular-nums", active ? "text-white/70" : "text-[#9B9B9B]")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Directory: Tree View (default) or Filtered Grid ── */}
        {!isFiltering ? (
          <div className="flex flex-col items-center">
            {/* Root Node: All Tools */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#0A0A0A] dark:border-[#FAFAFA] bg-[#0A0A0A] dark:bg-[#FAFAFA] text-white dark:text-[#0A0A0A] px-5 py-2 text-[14px] font-[500] shadow-sm">
              <span>All Tools</span>
              <span className="rounded-full bg-white/15 dark:bg-black/10 px-2 py-0.5 text-[11px] tabular-nums">
                {TOOLS.length}
              </span>
            </div>

            {/* Tree Trunk & Branch Connectors */}
            <div className="w-px h-6 bg-[#D4D4D4] dark:bg-[#2E2E2E]" aria-hidden="true" />
            <div className="hidden md:block w-2/3 h-px bg-[#D4D4D4] dark:bg-[#2E2E2E]" aria-hidden="true" />
            <div className="hidden md:grid md:grid-cols-3 w-2/3" aria-hidden="true">
              <div className="flex justify-start"><div className="w-px h-5 bg-[#D4D4D4] dark:bg-[#2E2E2E]" /></div>
              <div className="flex justify-center"><div className="w-px h-5 bg-[#D4D4D4] dark:bg-[#2E2E2E]" /></div>
              <div className="flex justify-end"><div className="w-px h-5 bg-[#D4D4D4] dark:bg-[#2E2E2E]" /></div>
            </div>

            {/* Mobile: uniform 1-column stack; Tablet/Desktop: 3 on top (most tools) + 4 on bottom */}
            <div className="w-full flex flex-col gap-3 md:gap-4 mt-2 md:mt-0">
              {/* Top Row: 3 Categories */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                {[...TOOL_CATEGORIES]
                  .sort((a, b) => (CATEGORY_COUNTS[b] ?? 0) - (CATEGORY_COUNTS[a] ?? 0))
                  .slice(0, 3)
                  .map((cat) => {
                  const catTools = TOOLS.filter((t) => t.category === cat);
                  const topFour = catTools.slice(0, 4);
                  return (
                    <div
                      key={cat}
                      className="group flex flex-col bg-[#F7F5F0] dark:bg-[#141414] border border-[#D8D3C8] dark:border-[#262626] rounded-[14px] p-4 transition-all duration-150 hover:border-[#1C1917] dark:hover:border-[#525252] hover:shadow-[0_6px_16px_rgba(0,0,0,0.04)]"
                    >
                      <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-[#F0F0F0]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-[8px] bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center shrink-0">
                            <ToolIcon category={cat} />
                          </div>
                          <h2 className="text-[14px] font-[600] text-[#0A0A0A] truncate m-0">
                            {cat}
                          </h2>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] px-2.5 py-0.5 text-[11px] font-[500] text-[#6B6B6B] tabular-nums">
                          {catTools.length}
                        </span>
                      </div>

                      <ul className="flex flex-col gap-1 list-none p-0 m-0 flex-1">
                        {topFour.map((tool) => (
                          <li key={tool.slug}>
                            <Link prefetch={false}
                              href={`/tools/${tool.slug}`}
                              className="group/row flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[13px] text-[#0A0A0A] hover:bg-neutral-500/10 transition-colors"
                            >
                              <span className="truncate font-[500]">{tool.name}</span>
                              <span className="text-[12px] text-[#9B9B9B] group-hover/row:text-[#0A0A0A] group-hover/row:translate-x-0.5 transition-all">
                                →
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 mt-2 border-t border-[#F0F0F0]">
                        <button
                          type="button"
                          onClick={() => { setActiveTab(cat); setQuery(""); }}
                          className="w-full flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[12px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] hover:bg-neutral-500/10 transition-colors"
                        >
                          <span>View all {catTools.length} tools</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Row: 4 Categories (slightly more compact on md+) */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {[...TOOL_CATEGORIES]
                  .sort((a, b) => (CATEGORY_COUNTS[b] ?? 0) - (CATEGORY_COUNTS[a] ?? 0))
                  .slice(3, 7)
                  .map((cat) => {
                  const catTools = TOOLS.filter((t) => t.category === cat);
                  const topFour = catTools.slice(0, 4);
                  return (
                    <div
                      key={cat}
                      className="group flex flex-col bg-[#F7F5F0] dark:bg-[#141414] border border-[#D8D3C8] dark:border-[#262626] rounded-[14px] p-4 md:p-3.5 transition-all duration-150 hover:border-[#1C1917] dark:hover:border-[#525252] hover:shadow-[0_6px_16px_rgba(0,0,0,0.04)]"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[#F0F0F0]">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 md:w-7 md:h-7 rounded-[8px] bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center shrink-0">
                            <ToolIcon category={cat} />
                          </div>
                          <h2 className="text-[14px] md:text-[13px] font-[600] text-[#0A0A0A] truncate m-0">
                            {cat}
                          </h2>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] px-2 py-0.5 text-[11px] font-[500] text-[#6B6B6B] tabular-nums">
                          {catTools.length}
                        </span>
                      </div>

                      <ul className="flex flex-col gap-1 list-none p-0 m-0 flex-1">
                        {topFour.map((tool) => (
                          <li key={tool.slug}>
                            <Link prefetch={false}
                              href={`/tools/${tool.slug}`}
                              className="group/row flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 md:px-2 md:py-1.5 text-[13px] md:text-[12.5px] text-[#0A0A0A] hover:bg-neutral-500/10 transition-colors"
                            >
                              <span className="truncate font-[500]">{tool.name}</span>
                              <span className="text-[12px] text-[#9B9B9B] group-hover/row:text-[#0A0A0A] group-hover/row:translate-x-0.5 transition-all">
                                →
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-2.5 mt-2 border-t border-[#F0F0F0]">
                        <button
                          type="button"
                          onClick={() => { setActiveTab(cat); setQuery(""); }}
                          className="w-full flex items-center justify-between rounded-[8px] px-2 py-1.5 text-[12px] font-[500] text-[#6B6B6B] hover:text-[#0A0A0A] hover:bg-neutral-500/10 transition-colors"
                        >
                          <span>View all {catTools.length}</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[13px] font-[400] text-[#6B6B6B] mb-5 m-0">
              {filtered.length} of {TOOLS.length} tools
              {activeTab !== "All" && ` in ${activeTab}`}
              {query && ` matching "${query}"`}
            </p>

            {filtered.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 list-none p-0 m-0" aria-label="Available tools">
                {filtered.map((tool) => (
                  <li key={tool.slug}>
                    <ToolCard tool={tool} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
                <div className="w-10 h-10 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center">
                  <SearchIcon />
                </div>
                <p className="text-[14px] font-[500] text-[#0A0A0A] m-0">No tools found</p>
                <p className="text-[13px] font-[400] text-[#6B6B6B] m-0">
                  Try a different keyword or{" "}
                  <button
                    onClick={() => { setQuery(""); setActiveTab("All"); }}
                    className="underline underline-offset-2 text-[#0A0A0A] hover:no-underline transition-all duration-100"
                  >
                    clear filters
                  </button>
                </p>
              </div>
            )}
          </>
        )}

        {/* ── How It Works + FAQ Bento (hidden when filtering) ── */}
        {!isFiltering && (
          <div className="mt-14 pt-12 border-t border-[#D8D3C8] dark:border-[#262626] flex flex-col gap-12">
            {/* 3-Step Privacy Bento */}
            <div>
              <p className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.07em] leading-none mb-4">
                How It Works
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    step: "01",
                    title: "Drop or Paste Locally",
                    desc: "Select a file or paste a JWT, JSON payload, or regex directly into the browser.",
                  },
                  {
                    step: "02",
                    title: "Processed On-Device",
                    desc: "All computation happens in your browser tab using Web APIs and client-side libraries.",
                  },
                  {
                    step: "03",
                    title: "Zero Server Logs",
                    desc: "Nothing is ever uploaded, stored, or tracked. Close the tab and your data is gone.",
                  },
                ].map((card) => (
                  <div
                    key={card.step}
                    className="flex flex-col gap-2 rounded-[14px] border border-[#D8D3C8] dark:border-[#262626] bg-[#F7F5F0] dark:bg-[#141414] p-5"
                  >
                    <span className="text-[11px] font-mono font-[600] text-[#6B6B6B]">
                      STEP {card.step}
                    </span>
                    <h3 className="text-[15px] font-[600] text-[#0A0A0A] dark:text-[#FAFAFA] m-0">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#6B6B6B] leading-relaxed m-0">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="max-w-3xl mx-auto w-full">
              <p className="text-[11px] font-[500] text-[#6B6B6B] uppercase tracking-[0.07em] leading-none mb-4 text-center">
                Frequently Asked Questions
              </p>
              <div className="flex flex-col gap-2">
                {[
                  {
                    q: "Are my files or JWT tokens uploaded to a server?",
                    a: "No. Every tool on GriffinKit runs 100% client-side in your browser. Your files, secrets, and payloads never leave your device.",
                  },
                  {
                    q: "Is GriffinKit really free with no sign-up?",
                    a: "Yes. All tools are completely free, ad-free, and require no account or registration.",
                  },
                  {
                    q: "Is GriffinKit open source?",
                    a: "Yes, GriffinKit is open-source under the MIT License on GitHub (ErevosShade/25tools).",
                  },
                ].map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-[12px] border border-[#D8D3C8] dark:border-[#262626] bg-white dark:bg-[#141414] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left text-[14px] font-[500] text-[#0A0A0A] dark:text-[#FAFAFA] hover:bg-[#F7F5F0]/60 dark:hover:bg-[#1A1A1A] transition-colors"
                      >
                        <span>{item.q}</span>
                        <span className="text-[#6B6B6B] text-[16px] leading-none shrink-0">
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3.5 text-[13px] text-[#6B6B6B] leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SEO paragraph */}
            <p className="text-[14px] font-[400] text-[#9B9B9B] leading-relaxed text-center max-w-2xl mx-auto m-0">
              GriffinKit is a free collection of {TOOLS.length} online tools for developers, designers and creators.
              Every tool runs in your browser — your files and data never leave your device.
              No sign-up, no paywalls, no limits. New tools added regularly.
            </p>
          </div>
        )}

      </section>

      {/* ══ CTA ═══════════════════════════════════════════════ */}
      <section className="border-t border-[#E5E5E5] bg-[#FAFAFA]" aria-label="Call to action">
        <div className="mx-auto max-w-6xl px-5 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-1 text-center sm:text-left">
            <p className="text-[15px] font-[500] text-[#0A0A0A] m-0 tracking-[-0.01em]">Have a tool suggestion?</p>
            <p className="text-[13px] font-[400] text-[#6B6B6B] m-0">Always looking to add tools people actually need.</p>
          </div>
          <Link prefetch={false}
            href="/about"
            className={cn(
              "inline-flex items-center justify-center shrink-0 h-9 px-5 rounded-full",
              "bg-[#0A0A0A] text-white text-[13px] font-[500] leading-none",
              "transition-colors duration-100 hover:bg-[#1a1a1a]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
            )}
          >
            Learn more →
          </Link>
        </div>
      </section>

    </div>
  );
}