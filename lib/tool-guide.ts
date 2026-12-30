import { TOOLS, type Tool, type ToolCategory } from "./tools";

type Question = [question: string, answer: string];

export interface ToolGuide {
  slug: string;
  steps: [string, string, string];
  benefit: string;
  questions: [Question, Question, Question, Question, Question] | [Question, Question, Question, Question, Question, Question];
  related: string[];
}

export const categoryPaths: Record<ToolCategory, string> = {
  Developer: "/tools/developer",
  "Security & Crypto": "/tools/security",
  PDF: "/tools/pdf",
  "Image & Design": "/tools/image",
  "Text & Writing": "/tools/text",
  "Converter & Data": "/tools/converter",
  "Date, Time & Math": "/tools/math",
};

// Curated picks. No page-view tracking or ranking service.
const popular = [
  "image-compressor", "pdf-merger", "json-formatter", "password-generator",
  "word-counter", "qr-generator", "image-resizer", "url-shortener",
  "pdf-splitter", "color-picker", "timestamp-converter", "unit-converter",
  "case-converter", "markdown-to-html", "date-calculator", "text-diff",
];
const catalog = new Map(TOOLS.map(tool => [tool.slug, tool]));

export function lookupTool(slug: string): Tool {
  const tool = catalog.get(slug);
  if (!tool) throw new Error(`Unknown tool in guide: ${slug}`);
  return tool;
}

function processingInfo(tool: Tool): Question {
  switch (tool.slug) {
    case "url-shortener":
      return ["Where is my destination stored?", "GriffinKit sends the address, alias and expiry to its redirect service so the link works for other people. Recent links also appear in this browser."];
    case "text-to-speech":
      return ["Is the voice generated locally?", "Your browser provides the voice. Some speech services use a remote server, so check the voice provider before reading sensitive text."];
    case "markdown-to-html":
    case "markdown-to-pdf":
    case "word-to-pdf":
      return ["Where does conversion happen?", "Your browser converts the document. A preview can still request images or other resources linked in the source."];
    case "pdf-compressor":
    case "pdf-to-images":
    case "pdf-text-extractor":
    case "pdf-unlock":
      return ["Does my PDF get uploaded?", "The browser loads PDF processing software over the network. The software reads the selected PDF on your device."];
    default:
      if (tool.category === "PDF") {
        return ["Where does my document go?", "Your browser processes it on this device. GriffinKit does not upload the document to a conversion server."];
      }
      return ["Where does the processing happen?", "This tool runs in your browser. GriffinKit does not send your input to a processing service."];
  }
}

export function getGuideContent(guide: ToolGuide) {
  const tool = lookupTool(guide.slug);
  const questions: Question[] = [
    ...guide.questions,
    processingInfo(tool),
    [`Is ${tool.name} free to use?`, "Yes. You can use the tool without creating an account or entering payment details."],
  ];
  const seen = new Set([tool.slug]);
  function links(slugs: string[], limit: number) {
    const result: Tool[] = [];
    for (const slug of slugs) {
      if (seen.has(slug)) continue;
      result.push(lookupTool(slug));
      seen.add(slug);
      if (result.length === limit) break;
    }
    return result;
  }
  return {
    tool,
    categoryHref: categoryPaths[tool.category],
    faqs: questions.map(([question, answer]) => ({ question, answer })),
    related: links(guide.related, 8),
    popular: links(popular, 8),
  };
}
