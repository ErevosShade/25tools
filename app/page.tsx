import Link from "next/link";
import { ArrowRight, ArrowUpRight, Grid2X2, Plus, Route, Search, Zap } from "lucide-react";
import { CategoryIcon, ToolGrid } from "@/components/tools/ToolDirectory";
import { FileDrop } from "@/components/tools/FileDrop";
import { SearchTrigger } from "@/components/ui/CommandSearch";
import { categoryPaths, lookupTool } from "@/lib/tool-guide";
import { CATEGORY_COUNTS, TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

const quickTools = [
  "image-compressor", "pdf-merger", "json-formatter", "qr-generator",
  "word-counter", "password-generator", "image-resizer", "pdf-splitter",
].flatMap((slug) => TOOLS.filter((tool) => tool.slug === slug));

const workflows = [
  {
    title: "Fit a photo into an application form",
    description: "Resize to the required pixel dimensions. If the saved image is still too large, compress it to reduce the file size.",
    steps: ["image-resizer", "image-compressor"],
  },
  {
    title: "Assemble a single PDF for submission",
    description: "Extract the pages you need from a longer document. Merge the saved pages with your cover letter or supporting files.",
    steps: ["pdf-splitter", "pdf-merger"],
  },
  {
    title: "Turn an API response into a spreadsheet",
    description: "Format the JSON to find the array of records. Copy that array into the converter and download a CSV.",
    steps: ["json-formatter", "json-to-csv"],
  },
];

const FAQS = [
  {
    question: "Which files can I drop on the homepage?",
    answer: "Drop JPG, PNG or WebP images, PDFs, or a single JSON, CSV or TXT file. GriffinKit suggests tools for the files you choose.",
  },
  {
    question: "Can I work with several files at once?",
    answer: "Drop up to 20 images together for compression, or select multiple PDFs to merge them. Keep images and PDFs in separate batches.",
  },
  {
    question: "How do I find a tool with the keyboard?",
    answer: "Press / on the homepage or Ctrl+K (⌘K on Mac) to search. Type a task, use the arrow keys to select a result and press Enter to open it.",
  },
  {
    question: "How do I save tools I use often?",
    answer: "Select the star beside a tool, then open Favorites in the sidebar. Your choices stay in this browser. Select the star again to remove a tool.",
  },
  {
    question: "Where are my files processed?",
    answer: "The file picker, image tools and PDF tools work in your browser. The URL shortener sends the destination URL to create a shareable link.",
  },
  {
    question: "Do I need an account?",
    answer: "No. All tools are free to use. Open a tool and start working without signing up.",
  },
  {
    question: "Why was my CSV, JSON or TXT file rejected?",
    answer: "The homepage accepts one text file at a time, up to 1 MB. For a larger file, open the tool directly and paste the section you need.",
  },
  {
    question: "Is GriffinKit open source?",
    answer: "Yes. GriffinKit is available on GitHub under the MIT License.",
  },
];

export default function HomePage() {
  return (
    <div className="workspace-container home-layout">
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-intro">
          <p className="home-note"><span /> Runs in your browser</p>
          <h1 id="home-heading">
            One tab.<br />
            <span className="hero-highlight">
              <mark>{TOOLS.length} tools.</mark>
              <svg aria-hidden="true" viewBox="0 0 52 55" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
                <path d="M4 23 13 4M17 33 40 16M24 46l22-1" />
              </svg>
            </span>
          </h1>
          <p className="home-description">
            Compress images, merge PDFs, format code, and more. <strong>All free. No sign-up.</strong>
          </p>
          <div className="home-actions">
            <Link className="workspace-button primary-button" prefetch={false} href="/tools">
              Browse all tools <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <SearchTrigger className="workspace-button">
              <Search size={16} aria-hidden="true" /> Search tools <kbd aria-hidden="true">/</kbd>
            </SearchTrigger>
          </div>
        </div>
        <FileDrop />
      </section>

      <section className="workspace-section" aria-labelledby="quick-heading">
        <div className="section-heading">
          <h2 id="quick-heading"><Zap size={22} aria-hidden="true" /> Quick actions</h2>
          <Link className="workspace-link" prefetch={false} href="/tools">View all tools <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
        <ToolGrid tools={quickTools} featured />
      </section>

      <section className="workspace-section" aria-labelledby="categories-heading">
        <div className="section-heading">
          <h2 id="categories-heading"><Grid2X2 size={21} aria-hidden="true" /> Browse by category</h2>
        </div>
        <ul className="category-grid">
          {TOOL_CATEGORIES.map((category) => (
            <li className="category-card" key={category}>
              <a className="category-card-heading" href={categoryPaths[category]}>
                <CategoryIcon category={category} />
                <div>
                  <h3>{category}</h3>
                  <p>{CATEGORY_COUNTS[category]} tools</p>
                </div>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <ul className="category-tool-list">
                {TOOLS.filter((tool) => tool.category === category).slice(0, 3).map((tool) => (
                  <li key={tool.slug}><Link prefetch={false} href={`/tools/${tool.slug}`}>{tool.name}</Link></li>
                ))}
              </ul>
            </li>
          ))}
          <li>
            <Link prefetch={false} href="/tools" className="all-categories-link">
              All {TOOLS.length} tools <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </section>

      <section className="workspace-section" aria-labelledby="workflow-heading">
        <div className="section-heading">
          <h2 id="workflow-heading"><Route size={22} aria-hidden="true" /> Tools that work well together</h2>
        </div>
        <ul className="home-workflows">
          {workflows.map(({ title, description, steps }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <ol>
                {steps.map(lookupTool).map((tool) => (
                  <li key={tool.slug}>
                    <Link href={`/tools/${tool.slug}`} prefetch={false}>
                      <CategoryIcon category={tool.category} slug={tool.slug} />
                      {tool.name}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Common questions</h2>
        {[FAQS.slice(0, 4), FAQS.slice(4)].map((group) => (
          <div className="faq-list" key={group[0].question}>
            {group.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<Plus size={17} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        ))}
      </section>
    </div>
  );
}
