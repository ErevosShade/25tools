import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools";
import { BASE_URL } from "@/lib/constants";
import { categoryPaths } from "@/lib/tool-guide";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "", "/tools", "/about", "/privacy", "/terms",
    ...Object.values(categoryPaths),
    ...TOOLS.map((tool) => `/tools/${tool.slug}`),
  ];
  return paths.map((path) => ({ url: BASE_URL + path }));
}
