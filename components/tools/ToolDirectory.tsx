import Link from "next/link";
import {
  Braces, Calculator, FileText, ImageIcon, Search, Files, KeyRound, QrCode,
  Scaling, Scissors, ShieldCheck, Shuffle, Type, X, type LucideIcon,
} from "lucide-react";
import { FavoriteButton } from "./Favorites";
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

const TOOL_ICONS: Record<string, LucideIcon> = {
  "pdf-merger": Files,
  "pdf-splitter": Scissors,
  "qr-generator": QrCode,
  "password-generator": KeyRound,
  "image-resizer": Scaling,
};

export function CategoryIcon({ category, slug }: { category: ToolCategory; slug?: string }) {
  const Icon = (slug && TOOL_ICONS[slug]) || CATEGORY_ICONS[category];

  return (
    <span className="category-icon" data-category={CATEGORY_IDS[category]} data-tool={slug} aria-hidden="true">
      <Icon size={20} strokeWidth={2} />
    </span>
  );
}

export function ToolGrid({ tools, featured = false }: { tools: Tool[]; featured?: boolean }) {
  return (
    <ul className={featured ? "tool-grid tool-grid-featured" : "tool-grid"}>
      {tools.map((tool) => (
        <li key={tool.slug}>
          <Link prefetch={false} href={`/tools/${tool.slug}`} className="directory-card">
            <CategoryIcon category={tool.category} slug={tool.slug} />
            <span className="directory-card-title">{tool.name}</span>
            <p>{tool.desc}</p>
          </Link>
          <FavoriteButton slug={tool.slug} name={tool.name} />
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
