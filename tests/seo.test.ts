import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BASE_URL } from "@/lib/constants";
import { generateToolMetadata } from "@/lib/generateToolMetadata";
import { jsonLd } from "@/lib/jsonLd";
import { categoryPaths } from "@/lib/tool-guide";
import { TOOLS } from "@/lib/tools";

it("publishes each category and tool once with a real static route", () => {
  const urls = sitemap().map(({ url }) => url);
  expect(new Set(urls).size).toBe(urls.length);
  for (const path of Object.values(categoryPaths)) {
    expect(path).not.toContain("#");
    expect(urls).toContain(BASE_URL + path);
    expect(existsSync(`app${path}/page.tsx`)).toBe(true);
  }
  for (const { slug } of TOOLS) {
    expect(urls).toContain(`${BASE_URL}/tools/${slug}`);
    expect(existsSync(`app/tools/${slug}/page.tsx`)).toBe(true);
    const layout = readFileSync(`app/tools/${slug}/layout.tsx`, "utf8");
    expect(layout).toContain(`generateToolMetadata("${slug}")`);
  }
});

it("keeps unique editorial copy intact in metadata and structured data", () => {
  expect(new Set(TOOLS.map(t => t.metaTitle)).size).toBe(TOOLS.length);
  expect(new Set(TOOLS.map(t => t.metaDescription)).size).toBe(TOOLS.length);
  for (const tool of TOOLS) {
    const metadata = generateToolMetadata(tool.slug);
    const schema = jsonLd(tool);
    expect(metadata.title).toBe(tool.metaTitle);
    expect(tool.metaTitle).not.toContain("GriffinKit");
    expect(metadata.description).toBe(schema.description);
    expect(metadata.alternates?.canonical).toBe(schema.url);
    expect(metadata.openGraph?.url).toBe(schema.url);
    expect(metadata.twitter?.description).toBe(schema.description);
  }
});
