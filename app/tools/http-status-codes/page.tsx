"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Search } from "lucide-react";

interface StatusCode {
  code: number;
  title: string;
  category: "1xx" | "2xx" | "3xx" | "4xx" | "5xx";
  description: string;
}

const STATUS_CODES: StatusCode[] = [
  { code: 100, title: "Continue", category: "1xx", description: "The initial part of a request has been received and has not yet been rejected by the server." },
  { code: 101, title: "Switching Protocols", category: "1xx", description: "The server understands and is willing to comply with the client's request to switch protocols." },
  { code: 200, title: "OK", category: "2xx", description: "The request has succeeded." },
  { code: 201, title: "Created", category: "2xx", description: "The request has been fulfilled and resulted in a new resource being created." },
  { code: 202, title: "Accepted", category: "2xx", description: "The request has been accepted for processing, but the processing has not been completed." },
  { code: 204, title: "No Content", category: "2xx", description: "The server has fulfilled the request and there is no additional content to send in the response." },
  { code: 206, title: "Partial Content", category: "2xx", description: "The server is delivering only part of the resource due to a range header sent by the client." },
  { code: 301, title: "Moved Permanently", category: "3xx", description: "The target resource has been assigned a new permanent URI." },
  { code: 302, title: "Found", category: "3xx", description: "The target resource resides temporarily under a different URI." },
  { code: 304, title: "Not Modified", category: "3xx", description: "There is no need to retransmit the requested resources; the cached version is still valid." },
  { code: 307, title: "Temporary Redirect", category: "3xx", description: "The target resource resides temporarily under a different URI and the request method must not change." },
  { code: 308, title: "Permanent Redirect", category: "3xx", description: "The target resource has been assigned a new permanent URI and the request method must not change." },
  { code: 400, title: "Bad Request", category: "4xx", description: "The server cannot or will not process the request due to a client error (e.g., malformed syntax)." },
  { code: 401, title: "Unauthorized", category: "4xx", description: "The request has not been applied because it lacks valid authentication credentials." },
  { code: 403, title: "Forbidden", category: "4xx", description: "The server understood the request but refuses to authorize it." },
  { code: 404, title: "Not Found", category: "4xx", description: "The origin server did not find a current representation for the target resource." },
  { code: 405, title: "Method Not Allowed", category: "4xx", description: "The method received in the request-line is known by the origin server but not supported by the target resource." },
  { code: 408, title: "Request Timeout", category: "4xx", description: "The server did not receive a complete request message within the time it was prepared to wait." },
  { code: 409, title: "Conflict", category: "4xx", description: "The request could not be completed due to a conflict with the current state of the target resource." },
  { code: 410, title: "Gone", category: "4xx", description: "Access to the target resource is no longer available at the origin server and this condition is likely permanent." },
  { code: 413, title: "Payload Too Large", category: "4xx", description: "The server is refusing to process a request because the request payload is larger than the server is willing to process." },
  { code: 415, title: "Unsupported Media Type", category: "4xx", description: "The origin server is refusing to service the request because the payload is in a format not supported." },
  { code: 422, title: "Unprocessable Entity", category: "4xx", description: "The server understands the content type and syntax of the request, but was unable to process the contained instructions." },
  { code: 429, title: "Too Many Requests", category: "4xx", description: "The user has sent too many requests in a given amount of time (rate limiting)." },
  { code: 500, title: "Internal Server Error", category: "5xx", description: "The server encountered an unexpected condition that prevented it from fulfilling the request." },
  { code: 501, title: "Not Implemented", category: "5xx", description: "The server does not support the functionality required to fulfill the request." },
  { code: 502, title: "Bad Gateway", category: "5xx", description: "The server, while acting as a gateway or proxy, received an invalid response from an inbound server." },
  { code: 503, title: "Service Unavailable", category: "5xx", description: "The server is currently unable to handle the request due to a temporary overload or scheduled maintenance." },
  { code: 504, title: "Gateway Timeout", category: "5xx", description: "The server, while acting as a gateway or proxy, did not receive a timely response from an upstream server." },
];

const CATEGORIES = ["All", "1xx", "2xx", "3xx", "4xx", "5xx"] as const;

const guide = {
  slug: "http-status-codes",
  steps: [
    "Enter a status number, title or keyword such as redirect.",
    "Choose a status family to narrow the list, or select All to search across families.",
    "Read the matching description and compare it with the response you received.",
  ],
  benefit: "Look up a response code from a browser log without sending another request. Filter by status family when you remember the kind of response but not the number.",
  questions: [
    ["Can I search by a phrase?", "Yes. Try a short term such as redirect or a number such as 404."],
    ["What does a 2xx code mean?", "The server reports a successful response."],
    ["What does a 3xx code indicate?", "The response concerns redirection or reuse of a cached representation."],
    ["How do 4xx and 5xx differ?", "The first group concerns the request. The second reports that the server failed to fulfill it."],
    ["Can it test a live URL?", "This is a reference list. It does not contact a website to check its current status."],
  ],
  related: ["chmod-calculator", "url-parser", "cron-parser", "number-base-converter", "text-diff", "json-formatter"],
} satisfies ToolGuide;

export default function HttpStatusCodesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STATUS_CODES.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return (
        String(item.code).includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <ToolPageWrapper
      toolName="HTTP Status Codes"
      description="Quickly search and reference standard HTTP response status codes and their meanings."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by code, name, or description (e.g. 404, timeout)..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <div className="flex gap-1 p-1 bg-[#F5F5F5] rounded-[8px] w-fit">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-[6px] transition-colors ${
                  category === cat
                    ? "bg-[#0A0A0A] text-white"
                    : "text-[#525252] hover:text-[#0A0A0A]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#737373] bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px]">
              No matching HTTP status codes found.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.code}
                className="p-3.5 bg-white border border-[#E5E5E5] rounded-[8px] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
              >
                <span className="font-mono text-[15px] font-bold px-2.5 py-1 bg-[#F5F5F5] text-[#0A0A0A] rounded-[6px] w-fit shrink-0">
                  {item.code}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-[#0A0A0A]">{item.title}</span>
                  <span className="text-[13px] text-[#525252]">{item.description}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
