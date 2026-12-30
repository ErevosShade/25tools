"use client";

import { useState, useCallback } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

type QueryParam = { id: string; key: string; value: string };

const guide = {
  slug: "url-parser",
  steps: [
    "Paste any full URL (including https://) into the URL input.",
    "Inspect the parsed protocol, hostname, port, pathname, and hash.",
    "Add, edit, or remove query parameters to rebuild the URL in real time.",
  ],
  benefit: "Inspect one part of a long link at a time. Editing parameters in separate fields helps prevent a missing separator when rebuilding the URL.",
  questions: [
    ["Why is my link rejected?", "Start with a complete address including its scheme, such as https://example.com."],
    ["Where does the query begin?", "The question mark separates the path from the query parameters."],
    ["What is the hash field?", "It holds the fragment beginning with #, often used to jump to a section."],
    ["Can I remove a tracking parameter?", "Remove its row, then copy the rebuilt address and check the remaining parameters."],
    ["Does parsing visit the destination?", "Parsing reads the address as text. It cannot tell you whether that page is available."],
  ],
  related: ["utm-builder", "url-encoder", "url-shortener", "qr-generator", "meta-tag-generator", "slug-generator", "http-status-codes"],
} satisfies ToolGuide;

export default function UrlParserPage() {
  const [urlInput, setUrlInput] = useState("https://example.com:8080/api/v1/users?page=2&sort=desc#results");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const parseUrl = useCallback((raw: string) => {
    try {
      const u = new URL(raw.trim());
      return { url: u, error: "" };
    } catch {
      return { url: null, error: raw.trim() ? "Invalid URL. Include protocol (e.g. https://)" : "" };
    }
  }, []);

  const parsed = parseUrl(urlInput);
  const urlObj = parsed.url;

  const queryParams: QueryParam[] = urlObj
    ? Array.from(urlObj.searchParams.entries()).map(([key, value], idx) => ({
        id: `${idx}-${key}`,
        key,
        value,
      }))
    : [];

  const updateSearchParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      if (!urlObj) return;
      const next = new URL(urlObj.toString());
      updater(next.searchParams);
      setUrlInput(next.toString());
      setError("");
    },
    [urlObj]
  );

  const handleParamChange = (index: number, field: "key" | "value", val: string) => {
    updateSearchParams((params) => {
      const entries = Array.from(params.entries());
      if (!entries[index]) return;
      entries[index][field === "key" ? 0 : 1] = val;
      Array.from(params.keys()).forEach((k) => params.delete(k));
      entries.forEach(([k, v]) => params.append(k, v));
    });
  };

  const handleAddParam = () => {
    updateSearchParams((params) => {
      params.append("key", "value");
    });
  };

  const handleRemoveParam = (index: number) => {
    updateSearchParams((params) => {
      const entries = Array.from(params.entries());
      entries.splice(index, 1);
      Array.from(params.keys()).forEach((k) => params.delete(k));
      entries.forEach(([k, v]) => params.append(k, v));
    });
  };

  const handleCopy = useCallback(async () => {
    if (!urlInput.trim()) return;
    try {
      await navigator.clipboard.writeText(urlInput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement("textarea");
      el.value = urlInput;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [urlInput]);

  return (
    <ToolPageWrapper
      toolName="URL Parser & Query Builder"
      description="Parse URLs into protocol, host, path, hash, and query parameters. Edit or add query parameters and rebuild the URL live."
      guide={guide}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="url-input" className="text-[13px] font-[500] text-[#0A0A0A] leading-none">
              URL
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!urlInput.trim()}
                className="px-3 py-1 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] hover:bg-[#F5F5F5] disabled:opacity-40 cursor-pointer"
              >
                {copied ? "Copied!" : "Copy URL"}
              </button>
              <button
                type="button"
                onClick={() => { setUrlInput(""); setError(""); }}
                className="px-3 py-1 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#737373] hover:bg-[#F5F5F5] cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
          <input
            id="url-input"
            type="text"
            value={urlInput}
            onChange={(e) => { setUrlInput(e.target.value); setError(""); }}
            placeholder="https://example.com/path?foo=bar"
            spellCheck={false}
            className={cn(
              "w-full px-3.5 py-2.5 rounded-[8px] border bg-[#F5F5F5] font-mono text-[13px] text-[#0A0A0A] outline-none transition-colors focus:bg-white",
              parsed.error || error ? "border-red-300 focus:border-red-400" : "border-[#E5E5E5] focus:border-[#0A0A0A]"
            )}
          />
            {(parsed.error || error) && (
            <p className="text-[12px] text-red-500 font-mono m-0">{parsed.error || error}</p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[12px] text-[#737373] mr-1">Samples:</span>
            {[
              { label: "API Endpoint", url: "https://api.example.com:8080/v1/users?page=2&sort=desc#results" },
              { label: "UTM Campaign", url: "https://shop.example.com/launch?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale" },
              { label: "OAuth Callback", url: "https://app.example.com/auth/callback?code=4/0AX4XfWh&state=xyz123&scope=email%20profile" },
            ].map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => { setUrlInput(sample.url); setError(""); }}
                className="px-2.5 py-1 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] text-[12px] text-[#525252] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {urlObj && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: "Protocol", value: urlObj.protocol },
                { label: "Hostname", value: urlObj.hostname },
                { label: "Port", value: urlObj.port || "(default)" },
                { label: "Pathname", value: urlObj.pathname },
                { label: "Origin", value: urlObj.origin },
                { label: "Hash", value: urlObj.hash || "(none)" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-1"
                >
                  <span className="text-[11px] font-[500] text-[#737373] uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className="font-mono text-[13px] text-[#0A0A0A] break-all">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-[500] text-[#0A0A0A]">
                  Query Parameters ({queryParams.length})
                </span>
                <button
                  type="button"
                  onClick={handleAddParam}
                  className="px-3 py-1.5 rounded-[6px] bg-[#0A0A0A] text-white text-[12px] font-[500] hover:bg-[#262626] transition-colors cursor-pointer"
                >
                  + Add Parameter
                </button>
              </div>

              {queryParams.length === 0 ? (
                <div className="p-4 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] text-[13px] text-[#737373]">
                  No query parameters. Click &quot;+ Add Parameter&quot; to add one.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {queryParams.map((param, idx) => (
                    <div key={param.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={param.key}
                        onChange={(e) => handleParamChange(idx, "key", e.target.value)}
                        placeholder="Key"
                        aria-label="Query parameter key"
                        className="min-w-0 flex-1 px-3 py-2 rounded-[8px] border border-[#E5E5E5] bg-white font-mono text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                      />
                      <span className="text-[#737373] font-mono">=</span>
                      <input
                        type="text"
                        value={param.value}
                        onChange={(e) => handleParamChange(idx, "value", e.target.value)}
                        placeholder="Value"
                        aria-label="Query parameter value"
                        className="min-w-0 flex-1 px-3 py-2 rounded-[8px] border border-[#E5E5E5] bg-white font-mono text-[13px] text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveParam(idx)}
                        className="px-3 py-2 rounded-[8px] border border-[#E5E5E5] bg-white text-[12px] text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </ToolPageWrapper>
  );
}
