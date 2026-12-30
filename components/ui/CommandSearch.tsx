"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { CategoryIcon } from "@/components/tools/ToolDirectory";
import { searchTools } from "@/lib/tool-discovery";
import { TOOLS } from "@/lib/tools";

export function SearchTrigger({ children, className }: { children: ReactNode; className: string }) {
  return (
    <button type="button" className={className} aria-label="Search tools" aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event("griffinkit:search"))}>
      {children}
    </button>
  );
}

export function CommandSearch() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const results = useMemo(() => query.trim() ? searchTools(query).slice(0, 12) : TOOLS.slice(0, 10), [query]);

  function openDialog() {
    setQuery("");
    setActiveIndex(0);
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector(".workspace-menu-panel[open]")) return;
      const command = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = pathname === "/" && event.key === "/" && !dialogRef.current?.open
        && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (!command && !slash) return;

      event.preventDefault();
      if (dialogRef.current?.open) dialogRef.current.close();
      else openDialog();
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("griffinkit:search", openDialog);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("griffinkit:search", openDialog);
    };
  }, [pathname]);

  function navigateTo(slug: string) {
    dialogRef.current?.close();
    router.push(`/tools/${slug}`);
  }

  return (
    <dialog
      ref={dialogRef}
      className="command-dialog"
      aria-label="Tool search"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="command-search-field">
        <Search size={19} aria-hidden="true" />
        <input
          ref={inputRef}
          aria-label="Search all tools"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-activedescendant={results[activeIndex] ? `command-result-${activeIndex}` : undefined}
          value={query}
          placeholder="Find a tool…"
          aria-controls="command-results"
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (!results.length) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const direction = event.key === "ArrowDown" ? 1 : -1;
              const next = Math.min(Math.max(0, activeIndex + direction), results.length - 1);
              setActiveIndex(next);
              document.getElementById(`command-result-${next}`)?.scrollIntoView({ block: "nearest" });
            } else if (event.key === "Enter" && results[activeIndex]) {
              event.preventDefault();
              navigateTo(results[activeIndex].slug);
            }
          }}
        />
        <button
          type="button"
          className="workspace-icon-button"
          aria-label="Close search"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <ul id="command-results" role="listbox" aria-label="Matching tools" className="command-results">
        {results.map((tool, index) => (
          <li key={tool.slug} role="presentation">
            <button
              type="button"
              id={`command-result-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === activeIndex}
              data-active={index === activeIndex}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => navigateTo(tool.slug)}
            >
              <CategoryIcon category={tool.category} slug={tool.slug} />
              <span><strong>{tool.name}</strong><small>{tool.desc}</small></span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {results.length === 0 && <p className="command-empty" role="status">No tools match “{query.trim()}”.</p>}
    </dialog>
  );
}
