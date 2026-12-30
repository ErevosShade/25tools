import Link from "next/link";
import { ToolGrid } from "@/components/tools/ToolDirectory";
import { type Tool } from "@/lib/tools";
import { BASE_URL } from "@/lib/constants";

interface CategoryPageShellProps {
  heading:       string;
  intro:         string;
  tools:         Tool[];
  breadcrumbLabel: string;
  breadcrumbSlug:  string;
  schemaId:      string;
}

export function CategoryPageShell({
  heading, intro, tools, breadcrumbLabel, breadcrumbSlug, schemaId,
}: CategoryPageShellProps) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type":    "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home",  item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Free Tools", item: `${BASE_URL}/tools` },
      { "@type": "ListItem", position: 3, name: breadcrumbLabel, item: `${BASE_URL}/tools/${breadcrumbSlug}` },
    ],
  };

  return (
    <>
      <script
        id={`json-ld-breadcrumb-${schemaId}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="workspace-container library-layout flex flex-col gap-7">

        {/* ── Breadcrumb ── */}
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 list-none p-0 m-0 flex-wrap">
            <li>
              <Link prefetch={false} href="/tools" className="text-[13px] font-[400] text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors duration-100 leading-none">
                Free Tools
              </Link>
            </li>
            <li aria-hidden="true"><span className="text-[13px] text-[#D0D0D0] select-none">›</span></li>
            <li aria-current="page">
              <span className="text-[13px] font-[400] text-[#0A0A0A] leading-none">{breadcrumbLabel}</span>
            </li>
          </ol>
        </nav>

        {/* ── Header ── */}
        <div className="flex flex-col gap-4">
          <h1 className="workspace-page-title">
            {heading}
          </h1>
          <p className="text-[16px] font-[400] text-[#6B6B6B] leading-relaxed m-0 max-w-2xl max-w-none">
            {intro}
          </p>
        </div>

        {/* ── Tool grid ── */}
        <ToolGrid tools={tools} />

        {/* ── Bottom link ── */}
        <div className="flex items-center justify-center pt-4 border-t border-[#E5E5E5]">
          <Link prefetch={false} href="/tools" className="text-[13px] font-[400] text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors duration-100 leading-none">
            View all free tools →
          </Link>
        </div>

      </div>
    </>
  );
}
