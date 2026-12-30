"use client";

import { useState, FormEvent } from "react";
import QRCode from "qrcode";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";

interface ShortenedItem {
  code: string;
  shortUrl: string;
  originalUrl: string;
  createdAt: string;
}

const STORAGE_KEY = "GriffinKit_short_urls";

const guide = {
  slug: "url-shortener",
  steps: [
    "Paste the full destination address, including https://.",
    "Choose an optional alias of 3–32 letters, numbers, hyphens or underscores. Set an expiry if needed.",
    "Select Shorten URL, then copy the link or download its QR code. Test the destination before sharing.",
  ],
  benefit: "For a handout or event poster, a short link and its matching QR code give readers two ways to reach the same destination. Make both in one pass.",
  questions: [
    ["Can I choose the last part of the link?", "Enter an available alias or leave it blank for an automatic code."],
    ["What if my alias is taken?", "Try a different name. An existing alias already points to another destination."],
    ["What does the QR code open?", "It encodes the short link. Scan it and check the final address before printing."],
    ["Where can I find a previous link?", "Recent history in this browser holds up to ten entries. Save important links elsewhere too."],
    ["Does clearing history delete the redirect?", "Clearing this browser’s list only removes the local entries. It does not revoke published links."],
  ],
  related: ["url-parser", "utm-builder", "url-encoder", "qr-generator", "meta-tag-generator", "slug-generator", "http-status-codes"],
} satisfies ToolGuide;

export default function UrlShortenerPage() {
  const [url, setUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiresInDays, setExpiresInDays] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ShortenedItem | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [history, setHistory] = useState<ShortenedItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ShortenedItem[]) : [];
    } catch {
      return [];
    }
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          customAlias: customAlias.trim() || undefined,
          expiresInDays: expiresInDays ? Number(expiresInDays) : null,
        }),
      });

      const data = (await res.json()) as {
        code?: string;
        shortPath?: string;
        originalUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.code || !data.shortPath || !data.originalUrl) {
        setError(data.error || "Failed to shorten URL.");
        return;
      }

      const fullShortUrl = `${window.location.origin}${data.shortPath}`;
      const newItem: ShortenedItem = {
        code: data.code,
        shortUrl: fullShortUrl,
        originalUrl: data.originalUrl,
        createdAt: new Date().toISOString(),
      };

      setResult(newItem);
      QRCode.toDataURL(fullShortUrl, { width: 180, margin: 2 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(""));
      setUrl("");
      setCustomAlias("");

      const updatedHistory = [newItem, ...history.filter((h) => h.code !== newItem.code)].slice(0, 10);
      setHistory(updatedHistory);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, code: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <ToolPageWrapper
      toolName="URL Shortener"
      description="Create a short link and matching QR code. The destination is saved on the redirect service."
      guide={guide}
    >
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="long-url" className="block text-sm font-medium mb-1.5">
              Long URL
            </label>
            <input
              id="long-url"
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/very/long/path?utm_source=..."
              className="w-full rounded-lg border border-[#E5E5E5] bg-[#F9F9F7] px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-alias" className="block text-sm font-medium mb-1.5">
                Custom Alias <span className="text-zinc-500 font-normal">(optional)</span>
              </label>
              <div className="flex items-center rounded-lg border border-[#E5E5E5] bg-[#F9F9F7] overflow-hidden focus-within:ring-2 focus-within:ring-[#0A0A0A]">
                <span className="px-3 py-2.5 text-sm text-[#6B6B6B] bg-[#EFEFED] border-r border-[#E5E5E5] select-none">
                  /s/
                </span>
                <input
                  id="custom-alias"
                  type="text"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  placeholder="my-custom-link (3–32 chars)"
                  pattern="[a-zA-Z0-9_-]{3,32}"
                  title="3–32 characters: letters, numbers, hyphens, or underscores"
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="expires-in" className="block text-sm font-medium mb-1.5">
                Link Expiration
              </label>
              <select
                id="expires-in"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(e.target.value)}
                className="w-full rounded-lg border border-[#E5E5E5] bg-[#F9F9F7] px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#9B9B9B] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
              >
                <option value="">Lifetime (Never expires)</option>
                <option value="1">24 hours</option>
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-2.5 text-sm font-medium text-white transition-colors"
          >
            {loading ? "Shortening..." : "Shorten URL"}
          </button>
        </form>

        {result && (
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Your Short Link
              </p>
              <a
                href={result.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate"
              >
                {result.shortUrl}
              </a>
              <p className="text-xs text-zinc-500 truncate">
                Target: {result.originalUrl}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(result.shortUrl, result.code)}
                  className="rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-3 py-1.5 text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  {copiedCode === result.code ? "Copied!" : "Copy Link"}
                </button>
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`qr-${result.code}.png`}
                    className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    Download QR
                  </a>
                )}
              </div>
            </div>

            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt={`QR code for ${result.shortUrl}`}
                className="w-28 h-28 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white p-1 shrink-0"
              />
            )}
          </div>
        )}

        {history.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent Links</h2>
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              >
                Clear history
              </button>
            </div>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-800">
              {history.map((item) => (
                <div
                  key={item.code}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <a
                      href={item.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 dark:text-blue-400 hover:underline block truncate"
                    >
                      {item.shortUrl}
                    </a>
                    <p className="text-xs text-zinc-500 truncate">{item.originalUrl}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.shortUrl, item.code)}
                    className="shrink-0 rounded-md border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {copiedCode === item.code ? "Copied!" : "Copy"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
