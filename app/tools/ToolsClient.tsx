"use client";

import { useMemo, useState } from "react";
import { CategoryIcon, DirectorySearch, ToolGrid } from "@/components/tools/ToolDirectory";
import { useDirectorySearchShortcut } from "@/components/tools/useDirectorySearchShortcut";
import { useLibraryCategory } from "@/components/tools/useLibraryCategory";
import { CATEGORY_IDS, searchTools } from "@/lib/tool-discovery";
import { CATEGORY_COUNTS, TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

export function ToolsClient() {
  const category = useLibraryCategory();
  const [query, setQuery] = useState("");
  const searchRef = useDirectorySearchShortcut();
  const tools = useMemo(() => searchTools(query, category), [query, category]);

  return (
    <div className="workspace-container library-layout">
      <div className="library-intro">
        {category !== "All" && <CategoryIcon category={category} />}
        <h1>{category === "All" ? "Tool library" : category}</h1>
        <p>{category === "All"
          ? `Explore all ${TOOLS.length} free tools for files, code, images, text, and more.`
          : `${CATEGORY_COUNTS[category]} free tools in this category.`}</p>
      </div>

      <nav className="category-filters" aria-label="Filter the tool library">
        <a href="#all" aria-current={category === "All" ? "page" : undefined}>All tools</a>
        {TOOL_CATEGORIES.map((item) => (
          <a
            key={item}
            href={`/tools#${CATEGORY_IDS[item]}`}
            aria-current={item === category ? "page" : undefined}
          >
            {item}
          </a>
        ))}
      </nav>

      <div className="library-search">
        <DirectorySearch query={query} onChange={setQuery} inputRef={searchRef} shortcut />
        <span className="result-count" role="status">{tools.length} {tools.length === 1 ? "tool" : "tools"}</span>
      </div>

      {tools.length ? (
        <ToolGrid tools={tools} />
      ) : (
        <div className="workspace-empty">
          <p>No tools match “{query.trim()}”.</p>
          <button type="button" className="workspace-link" onClick={() => setQuery("")}>Clear search</button>
        </div>
      )}
    </div>
  );
}
