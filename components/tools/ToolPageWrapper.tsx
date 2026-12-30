import { memo } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronRight, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { BASE_URL } from "@/lib/constants";
import { generateBreadcrumbSchema, generateFAQSchema, jsonLd } from "@/lib/jsonLd";
import { categoryPaths, getGuideContent, lookupTool, type ToolGuide } from "@/lib/tool-guide";
import type { Tool } from "@/lib/tools";
import { CategoryIcon } from "./ToolDirectory";
import { FavoriteButton } from "./Favorites";

export type { ToolGuide } from "@/lib/tool-guide";

interface ToolPageWrapperProps {
  toolName: string;
  description: string;
  children: React.ReactNode;
  guide: ToolGuide;
}

function PdfComparison() {
  return (
    <section className="guide-section" aria-labelledby="compare">
      <h2 id="compare">GriffinKit vs. iLovePDF and Smallpdf</h2>
      <p>
        If you already have the document on this device, GriffinKit skips the upload.
        Large files can still take time and memory to process. An online service can be
        useful when you need cloud storage or a workflow that spans devices.
      </p>
      <div className="guide-comparison">
        <table>
          <caption className="sr-only">File handling in the web versions of these services</caption>
          <thead>
            <tr><th scope="col">Web tool</th><th scope="col">Where your file goes</th><th scope="col">When to choose it</th></tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">GriffinKit</th>
              <td>Your browser reads the document on this device. There’s no server copy to delete.</td>
              <td>You want to work directly with a local file without signing in.</td>
            </tr>
            <tr>
              <th scope="row"><a href="https://www.ilovepdf.com/help/faq">iLovePDF <ArrowUpRight aria-hidden="true" /></a></th>
              <td>Its FAQ describes server uploads and a download window of up to two hours before deletion.</td>
              <td>You want to bring a file in from Google Drive or Dropbox.</td>
            </tr>
            <tr>
              <th scope="row"><a href="https://smallpdf.com/support">Smallpdf <ArrowUpRight aria-hidden="true" /></a></th>
              <td>For most tools, Smallpdf says it removes uploaded files after one hour. Saved files follow separate rules.</td>
              <td>You want to keep documents in a Smallpdf Pro storage account.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="guide-note">The service links above open each provider’s file handling policy. Features vary by tool and plan.</p>
    </section>
  );
}

function ToolLinks({ title, tools, children }: { title: string; tools: Tool[]; children?: React.ReactNode }) {
  return (
    <section className="guide-section">
      <h2>{title}</h2>
      <ul className="guide-links">
        {tools.map(({ slug, name }) => (
          <li key={slug}><Link prefetch={false} href={`/tools/${slug}`}>{name}</Link></li>
        ))}
        {children}
      </ul>
    </section>
  );
}

// Tool inputs can change on every keystroke or timer tick. Guide props stay constant.
const ToolHelp = memo(function ToolHelp({ toolName, guide }: Pick<ToolPageWrapperProps, "toolName" | "guide">) {
  const { tool, categoryHref, faqs, related, popular } = getGuideContent(guide);
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "All tools", url: `${BASE_URL}/tools` },
    { name: tool.category, url: `${BASE_URL}${categoryHref}` },
    { name: toolName, url: `${BASE_URL}/tools/${tool.slug}` },
  ]);
  const schemas = { breadcrumb, software: jsonLd(tool), faq: generateFAQSchema(faqs) };

  return (
    <>
      {Object.entries(schemas).map(([type, schema]) => (
        <script
          key={type}
          id={`json-ld-${type}-${tool.slug}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
      ))}

      <div className="tool-guide">
        <section className="guide-section" aria-labelledby="how-to">
          <h2 id="how-to">How to use {toolName}</h2>
          <ol className="guide-steps">
            {guide.steps.map((step, index) => (
              <li key={step}><span aria-hidden="true">{index + 1}</span>{step}</li>
            ))}
          </ol>
        </section>

        <section className="guide-section" aria-labelledby="why">
          <h2 id="why">Why use GriffinKit?</h2>
          <p>{guide.benefit}</p>
        </section>

        {tool.category === "PDF" && <PdfComparison />}

        <section className="guide-section" aria-labelledby="faq">
          <h2 id="faq">Frequently asked questions</h2>
          <dl className="guide-questions">
            {faqs.map(({ question, answer }) => (
              <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>
            ))}
          </dl>
        </section>

        <aside className="guide-feedback">
          <MessageSquare size={18} aria-hidden="true" />
          <span>Found a bug or have an idea for {toolName}?{" "}
            <a href={`mailto:hello@griffinkit.tech?subject=${encodeURIComponent(toolName + " feedback")}`}>Send feedback</a>
          </span>
        </aside>

        <ToolLinks title="Related tools" tools={related}>
          <li><a href={categoryHref}>All {tool.category} tools <ArrowRight size={14} aria-hidden="true" /></a></li>
        </ToolLinks>
        <ToolLinks title="Popular tools" tools={popular} />
      </div>
    </>
  );
});

export function ToolPageWrapper({ toolName, description, children, guide }: ToolPageWrapperProps) {
  const tool = lookupTool(guide.slug);
  return (
    <div className="workspace-container tool-workspace flex flex-col gap-8">
      <nav className="tool-breadcrumb" aria-label="Breadcrumb">
        <Link prefetch={false} href="/tools">All tools</Link>
        <ChevronRight aria-hidden="true" />
        <a href={categoryPaths[tool.category]}>{tool.category}</a>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{toolName}</span>
      </nav>

      <div className="flex flex-col gap-3">
        <div className="tool-title">
          <CategoryIcon category={tool.category} slug={tool.slug} />
          <h1 className="workspace-page-title">{toolName}</h1>
          <Badge variant={tool.free ? "free" : "pro"} />
          <FavoriteButton slug={tool.slug} name={tool.name} />
        </div>
        <p className="tool-description">{description}</p>
      </div>

      <div className="tool-workspace-panel">{children}</div>
      <ToolHelp guide={guide} toolName={toolName} />
    </div>
  );
}
