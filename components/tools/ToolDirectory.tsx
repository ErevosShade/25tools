import Link from "next/link";
import {
  ArrowUpRight, Braces, Calculator, FileText, ImageIcon, Search,
  ShieldCheck, Shuffle, Type, X,
} from "lucide-react";
import type { Ref } from "react";
import { CATEGORY_IDS } from "@/lib/tool-discovery";
import type { Tool, ToolCategory } from "@/lib/tools";

const CATEGORY_ICONS = {
  Developer: Braces,
  "Security & Crypto": ShieldCheck,
  PDF: FileText,
  "Image & Design": ImageIcon,
  "Text & Writing": Type,
  "Converter & Data": Shuffle,
  "Date, Time & Math": Calculator,
} as const;

export function CategoryIcon({ category }: { category: ToolCategory }) {
  const Icon = CATEGORY_ICONS[category];

  return (
    <span className="category-icon" data-category={CATEGORY_IDS[category]} aria-hidden="true">
      <Icon size={18} strokeWidth={1.8} />
    </span>
  );
}

export function ToolGrid({ tools, featured = false }: { tools: Tool[]; featured?: boolean }) {
  return (
    <ul className={featured ? "tool-grid tool-grid-featured" : "tool-grid"}>
      {tools.map((tool) => (
        <li key={tool.slug}>
          <Link prefetch={false} href={`/tools/${tool.slug}`} className="directory-card">
            <div className="directory-card-top">
              <CategoryIcon category={tool.category} />
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
            <span className="directory-card-title">{tool.name}</span>
            <p>{tool.desc}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DirectorySearch({
  query, onChange, inputRef, shortcut = false,
}: {
  query: string;
  onChange: (query: string) => void;
  inputRef: Ref<HTMLInputElement>;
  shortcut?: boolean;
}) {
  return (
    <div className="directory-search">
      <Search size={18} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        aria-label="Search tools"
        placeholder="Search tools, e.g. PDF or JSON"
        value={query}
        onChange={(event) => onChange(event.target.value)}
      />
      {query ? (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")}>
          <X size={17} aria-hidden="true" />
        </button>
      ) : shortcut && <kbd aria-hidden="true">/</kbd>}
    </div>
  );
}
