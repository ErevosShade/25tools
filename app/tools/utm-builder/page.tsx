"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Copy, Check, RotateCcw } from "lucide-react";

const guide = {
  slug: "utm-builder",
  steps: [
    "Enter your destination website URL.",
    "Fill in your UTM parameters (Source, Medium, Campaign, and optional Term/Content).",
    "Copy the generated tracking URL with one click.",
  ],
  benefit: "Build consistent campaign links by entering each label in its own field. Review the finished URL before adding it to a newsletter or poster.",
  questions: [
    ["What belongs in Source?", "Use the publisher or origin of the visit, such as newsletter."],
    ["How is Medium different?", "Medium describes the channel, such as email."],
    ["What is Campaign for?", "Use one consistent name for the effort you want to group together."],
    ["When should I use Content?", "Use different values to distinguish two links to the same destination."],
    ["Does this tool count visits?", "It creates a tagged address. Reporting depends on the analytics setup on the destination site."],
  ],
  related: ["url-parser", "url-encoder", "url-shortener", "qr-generator", "meta-tag-generator", "slug-generator", "http-status-codes"],
} satisfies ToolGuide;

export default function UtmBuilderPage() {
  const [baseUrl, setBaseUrl] = useState("https://example.com");
  const [source, setSource] = useState("newsletter");
  const [medium, setMedium] = useState("email");
  const [campaign, setCampaign] = useState("spring_launch");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("");
  const [copied, setCopied] = useState(false);

  const { generatedUrl, error } = useMemo(() => {
    const trimmed = baseUrl.trim();
    if (!trimmed) return { generatedUrl: "", error: "" };
    try {
      const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
      if (source.trim()) url.searchParams.set("utm_source", source.trim());
      if (medium.trim()) url.searchParams.set("utm_medium", medium.trim());
      if (campaign.trim()) url.searchParams.set("utm_campaign", campaign.trim());
      if (term.trim()) url.searchParams.set("utm_term", term.trim());
      if (content.trim()) url.searchParams.set("utm_content", content.trim());
      return { generatedUrl: url.toString(), error: "" };
    } catch {
      return { generatedUrl: "", error: "Please enter a valid base URL." };
    }
  }, [baseUrl, source, medium, campaign, term, content]);

  const handleCopy = async () => {
    if (!generatedUrl) return;
    await navigator.clipboard.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setBaseUrl("");
    setSource("");
    setMedium("");
    setCampaign("");
    setTerm("");
    setContent("");
  };

  return (
    <ToolPageWrapper
      toolName="UTM Builder"
      description="Build clean, properly encoded UTM campaign tracking URLs for Google Analytics and marketing."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-[#737373] mr-1">Presets:</span>
          {[
            { label: "Newsletter", source: "newsletter", medium: "email", campaign: "weekly_digest" },
            { label: "Google Ads", source: "google", medium: "cpc", campaign: "search_brand" },
            { label: "Social Post", source: "linkedin", medium: "social", campaign: "product_launch" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                if (!baseUrl.trim()) setBaseUrl("https://example.com");
                setSource(preset.source);
                setMedium(preset.medium);
                setCampaign(preset.campaign);
              }}
              className="px-2.5 py-1 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] text-[12px] text-[#525252] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Website URL *
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com/landing-page"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Campaign Source (utm_source)
            </label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="google, newsletter, twitter"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Campaign Medium (utm_medium)
            </label>
            <input
              type="text"
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              placeholder="cpc, email, social"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Campaign Name (utm_campaign)
            </label>
            <input
              type="text"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              placeholder="spring_sale"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Campaign Term (utm_term)
            </label>
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Optional paid keyword"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Campaign Content (utm_content)
            </label>
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Optional ad variation or CTA (e.g. header_link)"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Generated Campaign URL
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="flex items-center gap-1 px-2.5 py-1 text-[12px] text-[#525252] hover:text-[#0A0A0A]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                onClick={handleCopy}
                disabled={!generatedUrl}
                className="flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium bg-[#0A0A0A] text-white rounded-[6px] disabled:opacity-40 hover:bg-[#262626]"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy URL"}
              </button>
            </div>
          </div>
          {error ? (
            <p className="text-[13px] text-red-600">{error}</p>
          ) : (
            <p className="font-mono text-[13px] text-[#0A0A0A] break-all">
              {generatedUrl || "Enter a website URL above to generate your UTM link."}
            </p>
          )}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
