import Fuse from "fuse.js";
import { filterTools, TOOLS, type ToolCategory } from "@/lib/tools";

export const CATEGORY_IDS = {
  Developer: "developer",
  "Security & Crypto": "security",
  PDF: "pdf",
  "Image & Design": "image",
  "Text & Writing": "text",
  "Converter & Data": "converter",
  "Date, Time & Math": "math",
} as const satisfies Record<ToolCategory, string>;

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

export function searchTools(query: string, category: ToolCategory | "All" = "All") {
  const term = query.trim();
  if (!term) return filterTools(TOOLS, category, "");

  const matches = fuse.search(term)
    .map(({ item }) => item)
    .filter((tool) => category === "All" || tool.category === category);

  return matches.length ? matches : filterTools(TOOLS, category, term);
}
