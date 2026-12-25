import type { Metadata } from "next";
import { TOOLS } from "@/lib/tools";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title:       "Free Online PDF Tools",
  description: "Free online PDF tools with no file size limits. Merge PDFs, remove pages, convert images to PDF, and turn Word docs into PDFs right in your browser.",
  keywords:    ["free online pdf tools","pdf tools online free","pdf editor online free","online pdf tools no sign up","GriffinKit pdf tools"],
  alternates:  { canonical: `${BASE_URL}/tools/pdf` },
  openGraph: {
    title:       "Free Online PDF Tools | GriffinKit",
    description: "Free PDF tools online. No sign-up, no file size limit, runs in your browser.",
    url:         `${BASE_URL}/tools/pdf`,
    siteName:    "GriffinKit",
    images:      [{ url: "/og-image.png", width: 1200, height: 630, alt: "Free Online PDF Tools — GriffinKit" }],
  },
};

const pdfTools = TOOLS.filter((t) => t.category === "PDF");

export default function PdfToolsPage() {
  return (
    <CategoryPageShell
      heading="Free Online PDF Tools — GriffinKit"
      intro="Work with PDFs entirely in your browser — free, instant and with no file size limits. GriffinKit gives you 4 essential PDF tools: merge files, remove pages with PageTrim, convert images to PDF and turn Word documents into PDFs, all without uploading anything to a server."
      tools={pdfTools}
      breadcrumbLabel="PDF Tools"
      breadcrumbSlug="pdf"
      schemaId="pdf"
    />
  );
}