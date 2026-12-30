"use client";

import { useState, useMemo } from "react";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { cn } from "@/lib/utils";

function formatXml(xml: string, indentSize = 2): string {
  const pad = " ".repeat(indentSize);
  let formatted = "";
  const reg = /(>)(<)(\/*)/g;
  const cleaned = xml.replace(/>\s+</g, "><").replace(reg, "$1\n$2$3");
  let indent = 0;

  for (const line of cleaned.split("\n")) {
    let change = 0;
    if (line.match(/^<\/\w/)) {
      indent = Math.max(0, indent - 1);
    } else if (line.match(/^<\w[^>]*[^/]>.*<\/\w[^>]*>$/)) {
      change = 0;
    } else if (line.match(/^<\w[^>]*[^/]>$/) && !line.startsWith("<?") && !line.startsWith("<!")) {
      change = 1;
    }
    formatted += pad.repeat(indent) + line + "\n";
    indent += change;
  }
  return formatted.trim();
}

function xmlNodeToJson(node: Element): unknown {
  const obj: Record<string, unknown> = {};

  if (node.attributes.length > 0) {
    const attrs: Record<string, string> = {};
    for (let i = 0; i < node.attributes.length; i++) {
      const attr = node.attributes[i];
      attrs[`@${attr.name}`] = attr.value;
    }
    Object.assign(obj, attrs);
  }

  const children = Array.from(node.children);
  if (children.length === 0) {
    const text = node.textContent?.trim() ?? "";
    if (Object.keys(obj).length === 0) return text;
    if (text) obj["#text"] = text;
    return obj;
  }

  for (const child of children) {
    const childVal = xmlNodeToJson(child);
    if (obj[child.tagName] !== undefined) {
      if (!Array.isArray(obj[child.tagName])) {
        obj[child.tagName] = [obj[child.tagName]];
      }
      (obj[child.tagName] as unknown[]).push(childVal);
    } else {
      obj[child.tagName] = childVal;
    }
  }
  return obj;
}

const SAMPLE_XML = `<catalog><book id="bk101"><author>Gambardella, Matthew</author><title>XML Developer's Guide</title><price>44.95</price></book></catalog>`;

const guide = {
  slug: "xml-formatter",
  steps: [
    "Paste your raw or minified XML into the input box.",
    "Choose Format, Minify, or Convert to JSON.",
    "Copy the validated result with one click.",
  ],
  benefit: "Inspect a compact XML document and try a JSON representation without switching editors. The formatter helps reveal nesting before you decide what to extract.",
  questions: [
    ["Why does parsing fail?", "Check for mismatched tags, multiple root elements or an unescaped ampersand."],
    ["Can I reduce whitespace?", "Choose Minify and check any elements where whitespace is meaningful."],
    ["Can I get JSON instead?", "Select Convert to JSON and review the resulting keys."],
    ["Does validation check a schema?", "It checks whether the markup parses. It does not verify your application’s schema."],
    ["Can I recreate the identical XML from the JSON?", "Keep the original. XML attributes, mixed content and ordering can be represented differently in JSON."],
  ],
  related: ["json-to-csv", "csv-to-json", "json-yaml-converter", "markdown-table-generator", "json-formatter", "sql-to-json", "json-to-typescript"],
} satisfies ToolGuide;

export default function XmlFormatterPage() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"format" | "minify" | "to-json">("format");
  const [copied, setCopied] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(input, "application/xml");
      const parseError = doc.querySelector("parsererror");
      if (parseError) {
        return { output: "", error: parseError.textContent?.split("\n")[0] || "Invalid XML" };
      }

      if (mode === "format") {
        return { output: formatXml(input), error: "" };
      } else if (mode === "minify") {
        return { output: input.replace(/>\s+</g, "><").trim(), error: "" };
      } else {
        const root = doc.documentElement;
        return { output: JSON.stringify({ [root.tagName]: xmlNodeToJson(root) }, null, 2), error: "" };
      }
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Failed to process XML" };
    }
  }, [input, mode]);

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolPageWrapper
      toolName="XML Formatter & JSON Converter"
      description="Pretty-print, minify, validate, and convert XML documents into JSON in your browser."
      guide={guide}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {[
              { id: "format", label: "Format XML" },
              { id: "minify", label: "Minify XML" },
              { id: "to-json", label: "XML → JSON" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id as typeof mode)}
                className={cn(
                  "h-8 px-4 rounded-[8px] border text-[13px] font-[500] transition-colors duration-100",
                  mode === m.id
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_XML)}
              className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
            >
              Load Sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="h-8 px-3 rounded-[8px] border border-[#E5E5E5] bg-white text-[13px] font-[500] text-[#6B6B6B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-[500] text-[#0A0A0A]">XML Input</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="<root><item>Hello</item></root>"
              rows={11}
              className={cn(
                "w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[13px]",
                "bg-[#F5F5F5] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y",
                "focus:bg-white focus:border-[#0A0A0A] transition-colors duration-100"
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-[500] text-[#0A0A0A]">
                {mode === "to-json" ? "JSON Output" : "XML Output"}
              </label>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="h-7 px-2.5 rounded-[6px] border border-[#E5E5E5] bg-white text-[12px] font-[500] text-[#0A0A0A] disabled:opacity-40 hover:border-[#0A0A0A] transition-colors"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="Output will appear here..."
              rows={11}
              className="w-full p-3.5 rounded-[8px] border border-[#E5E5E5] font-mono text-[13px] bg-[#FAFAFA] text-[#0A0A0A] placeholder:text-[#9B9B9B] outline-none resize-y"
            />
          </div>
        </div>

        {error && <p className="text-[13px] text-red-500 m-0">Error: {error}</p>}
      </div>
    </ToolPageWrapper>
  );
}
