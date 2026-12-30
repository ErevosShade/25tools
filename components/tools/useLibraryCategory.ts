"use client";

import { useSyncExternalStore } from "react";
import { CATEGORY_IDS } from "@/lib/tool-discovery";
import { TOOL_CATEGORIES, type ToolCategory } from "@/lib/tools";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getCategory(): ToolCategory | "All" | "Favorites" {
  if (window.location.hash === "#favorites") return "Favorites";
  return TOOL_CATEGORIES.find((category) => window.location.hash === `#${CATEGORY_IDS[category]}`) ?? "All";
}

export function useLibraryCategory() {
  return useSyncExternalStore(subscribe, getCategory, () => "All" as const);
}
