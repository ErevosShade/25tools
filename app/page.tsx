import Link from "next/link";
import { ArrowRight, Grid2X2, Search, Zap } from "lucide-react";
import { CategoryIcon, ToolGrid } from "@/components/tools/ToolDirectory";
import { FileDrop } from "@/components/tools/FileDrop";
import { SearchTrigger } from "@/components/ui/CommandSearch";
import { CATEGORY_IDS } from "@/lib/tool-discovery";
import { CATEGORY_COUNTS, TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

const quickTools = [
  "image-compressor", "pdf-merger", "json-formatter", "qr-generator",
  "word-counter", "password-generator", "image-resizer", "pdf-splitter",
].flatMap((slug) => TOOLS.filter((tool) => tool.slug === slug));

const FAQS = [
  {
    question: "Where are my files processed?",
    answer: "The file picker, image tools and PDF tools work in your browser. The URL shortener sends the destination URL to create a shareable link.",
  },
  {
    question: "Do I need an account?",
    answer: "No. Every tool is free to use without an account. Your favorite tools are saved in this browser.",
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
          <li>
            <Link prefetch={false} href="/tools" className="all-categories-link">
              All {TOOLS.length} tools <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </section>

      <section className="home-faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Common questions</h2>
        <div className="faq-list">
          {FAQS.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
