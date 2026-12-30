"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check } from "lucide-react";

function escapeAttr(val: string): string {
  return val.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const guide = {
  slug: "meta-tag-generator",
  steps: [
    "Enter your page title, description, canonical URL, and preview image URL.",
    "Choose your preferred Twitter Card format.",
    "Copy the generated HTML meta tags into your site's <head>.",
  ],
  benefit: "Prepare page metadata and social sharing tags from the same title, description and image. Copy the result into a template after checking the URLs.",
  questions: [
    ["Where do the tags go?", "Place them inside the document head or use your framework’s metadata settings."],
    ["What is the canonical URL?", "It identifies the preferred address for this page."],
    ["Which image address should I use?", "Choose a complete URL that a public preview service can load."],
    ["Does it generate social tags?", "The output includes Open Graph and Twitter Card metadata."],
    ["Will the preview change immediately?", "Sharing services may cache earlier metadata. Check the published page after updating it."],
  ],
  related: ["url-parser", "utm-builder", "url-encoder", "url-shortener", "qr-generator", "slug-generator", "http-status-codes"],
} satisfies ToolGuide;

export default function MetaTagGeneratorPage() {
  const [title, setTitle] = useState("My Awesome Website");
  const [description, setDescription] = useState("Fast, privacy-first tools that run 100% in your browser.");
  const [url, setUrl] = useState("https://example.com");
  const [image, setImage] = useState("https://example.com/og-image.png");
  const [siteName, setSiteName] = useState("Example");
  const [twitterCard, setTwitterCard] = useState("summary_large_image");
  const [copied, setCopied] = useState(false);

  const htmlOutput = useMemo(() => {
    const lines: string[] = [];
    if (title.trim()) {
      lines.push(`<title>${escapeAttr(title.trim())}</title>`);
      lines.push(`<meta name="title" content="${escapeAttr(title.trim())}" />`);
    }
    if (description.trim()) {
      lines.push(`<meta name="description" content="${escapeAttr(description.trim())}" />`);
    }

    lines.push("", "<!-- Open Graph / Facebook -->");
    lines.push(`<meta property="og:type" content="website" />`);
    if (url.trim()) lines.push(`<meta property="og:url" content="${escapeAttr(url.trim())}" />`);
    if (title.trim()) lines.push(`<meta property="og:title" content="${escapeAttr(title.trim())}" />`);
    if (description.trim()) lines.push(`<meta property="og:description" content="${escapeAttr(description.trim())}" />`);
    if (image.trim()) lines.push(`<meta property="og:image" content="${escapeAttr(image.trim())}" />`);
    if (siteName.trim()) lines.push(`<meta property="og:site_name" content="${escapeAttr(siteName.trim())}" />`);

    lines.push("", "<!-- Twitter -->");
    lines.push(`<meta property="twitter:card" content="${escapeAttr(twitterCard)}" />`);
    if (url.trim()) lines.push(`<meta property="twitter:url" content="${escapeAttr(url.trim())}" />`);
    if (title.trim()) lines.push(`<meta property="twitter:title" content="${escapeAttr(title.trim())}" />`);
    if (description.trim()) lines.push(`<meta property="twitter:description" content="${escapeAttr(description.trim())}" />`);
    if (image.trim()) lines.push(`<meta property="twitter:image" content="${escapeAttr(image.trim())}" />`);

    return lines.join("\n");
  }, [title, description, url, image, siteName, twitterCard]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(htmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageWrapper
      toolName="Meta Tag Generator"
      description="Generate SEO, Open Graph, and Twitter Card meta tags for your website's <head>."
      guide={guide}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Page Title ({title.length}/60)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Description ({description.length}/160)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A] resize-y"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Page URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              OG Image URL
            </label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                Site Name
              </label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                Twitter Card
              </label>
              <select
                value={twitterCard}
                onChange={(e) => setTwitterCard(e.target.value)}
                className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
              >
                <option value="summary_large_image">summary_large_image</option>
                <option value="summary">summary</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Generated HTML
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium bg-[#0A0A0A] text-white rounded-[6px] hover:bg-[#262626]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy HTML"}
            </button>
          </div>
          <textarea
            readOnly
            value={htmlOutput}
            rows={16}
            spellCheck={false}
            className="w-full p-3.5 font-mono text-[12px] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] focus:outline-none resize-y"
          />
        </div>
      </div>
    </ToolPageWrapper>
  );
}
