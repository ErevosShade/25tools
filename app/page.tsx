"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, GitFork, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { CategoryIcon, DirectorySearch, ToolGrid } from "@/components/tools/ToolDirectory";
import { useDirectorySearchShortcut } from "@/components/tools/useDirectorySearchShortcut";
import { CATEGORY_IDS, searchTools } from "@/lib/tool-discovery";
import { CATEGORY_COUNTS, TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

const QUICK_ACTIONS = [
  { slug: "pdf-splitter", label: "Split a PDF" },
  { slug: "image-resizer", label: "Resize an image" },
  { slug: "qr-generator", label: "Generate a QR code" },
];

const POPULAR_SLUGS = ["image-compressor", "pdf-merger", "json-formatter", "jwt-reader"];
const popularTools = POPULAR_SLUGS.flatMap((slug) => TOOLS.filter((tool) => tool.slug === slug));

const FAQS = [
  {
    question: "Where are my files processed?",
    answer: "Image and PDF tools process your files directly in your browser. The URL shortener sends the destination URL to create a shareable link.",
  },
  {
    question: "Do I need an account?",
    answer: "No. You can open any tool and start using it for free, without an account.",
  },
  {
    question: "Is GriffinKit open source?",
    answer: "Yes. GriffinKit is available on GitHub under the MIT License.",
  },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const searchRef = useDirectorySearchShortcut();
  const results = useMemo(() => searchTools(query), [query]);
  const searching = Boolean(query.trim());

  return (
    <div className="workspace-container home-layout">
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-intro">
          <p className="home-note"><ShieldCheck size={16} aria-hidden="true" /> {TOOLS.length} free tools · No sign-up</p>
          <h1 id="home-heading">Good tools.<br /><span>Less busywork.</span></h1>
          <p className="home-description">
            Compress an image, merge a PDF, clean up code, and get back to what you were doing.
          </p>
          <DirectorySearch query={query} onChange={setQuery} inputRef={searchRef} shortcut />
          <Link className="workspace-link" prefetch={false} href="/tools">
            Browse all tools <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <section className="quick-panel" aria-labelledby="quick-heading">
          <div className="quick-sheet">
            <h2 id="quick-heading">Quick actions</h2>
            <ul>
              {QUICK_ACTIONS.map(({ slug, label }) => {
                const tool = TOOLS.find((entry) => entry.slug === slug);
                if (!tool) return null;

                return (
                  <li key={slug}>
                    <Link prefetch={false} href={`/tools/${slug}`}>
                      <CategoryIcon category={tool.category} />
                      {label}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </section>

      {searching ? (
        <section className="workspace-section" aria-labelledby="home-results">
          <div className="section-heading">
            <h2 id="home-results">Search results</h2>
            <span className="result-count" role="status">{results.length} {results.length === 1 ? "tool" : "tools"}</span>
          </div>
          {results.length ? (
            <ToolGrid tools={results} />
          ) : (
            <div className="workspace-empty">
              <p>No tools match “{query.trim()}”.</p>
              <button type="button" className="workspace-link" onClick={() => setQuery("")}>Clear search</button>
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="workspace-section" aria-labelledby="featured-heading">
            <div className="section-heading">
              <h2 id="featured-heading">Popular tools</h2>
              <Link className="workspace-link" prefetch={false} href="/tools">View all <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <ToolGrid tools={popularTools} featured />
          </section>

          <section className="workspace-section" aria-labelledby="categories-heading">
            <div className="section-heading"><h2 id="categories-heading">Browse by category</h2></div>
            <ul className="category-grid">
              {TOOL_CATEGORIES.map((category) => (
                <li className="category-card" key={category}>
                  <a className="category-card-heading" href={`/tools#${CATEGORY_IDS[category]}`}>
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
            </ul>
          </section>

          <section className="home-faq" aria-labelledby="faq-heading">
            <div>
              <h2 id="faq-heading">A few common questions</h2>
              <a className="workspace-link" href="https://github.com/ErevosShade/25tools">
                <GitFork size={16} aria-hidden="true" /> View on GitHub
              </a>
            </div>
            <div className="faq-list">
              {FAQS.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
