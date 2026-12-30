import { describe, expect, it } from "vitest";
import { getGuideContent, type ToolGuide } from "@/lib/tool-guide";
import { generateFAQSchema } from "@/lib/jsonLd";

const sample: ToolGuide = {
  slug: "pdf-merger",
  steps: ["Choose files", "Reorder them", "Merge"],
  benefit: "Combine documents.",
  questions: [
    ["How many?", "At least two."],
    ["Which files?", "PDFs."],
    ["In what order?", "Top to bottom."],
    ["How do I reorder?", "Drag a row."],
    ["How do I save?", "Download the file."],
  ],
  related: ["pdf-merger", "pdf-splitter", "pdf-splitter", "pdf-compressor"],
};

describe("tool guides", () => {
  it("keeps related and popular links unique and excludes the current tool", () => {
    const { related, popular, categoryHref } = getGuideContent(sample);
    expect(categoryHref).toBe("/tools/pdf");
    expect(related.map(tool => tool.slug)).toEqual(["pdf-splitter", "pdf-compressor"]);
    expect(popular).toHaveLength(8);
    const links = [sample.slug, ...related.map(tool => tool.slug), ...popular.map(tool => tool.slug)];
    expect(new Set(links).size).toBe(links.length);
  });

  it("reports missing destinations during static rendering", () => {
    expect(() => getGuideContent({ ...sample, related: ["missing-tool"] })).toThrow("missing-tool");
  });

  it("includes all seven answers in the same order in the FAQ schema", () => {
    const { faqs } = getGuideContent(sample);
    expect(faqs).toHaveLength(7);
    expect(faqs[5].answer).toContain("on this device");
    expect(generateFAQSchema(faqs)?.mainEntity.map(item => [item.name, item.acceptedAnswer.text]))
      .toEqual(faqs.map(item => [item.question, item.answer]));
  });

  it("explains processing exceptions for redirects, voices and document previews", () => {
    for (const [slug, detail] of [
      ["url-shortener", "redirect service"],
      ["text-to-speech", "remote server"],
      ["markdown-to-pdf", "linked"],
      ["word-to-pdf", "linked"],
    ]) {
      const { faqs } = getGuideContent({ ...sample, slug });
      expect(faqs[5].answer).toContain(detail);
    }
  });
});
