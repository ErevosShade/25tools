import type { Metadata } from "next";
import { TOOLS} from "@/lib/tools";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title:       "Free Online Text & Writing Tools",
  description: "Free online text tools: count words and keyword frequency, convert text case, generate URL slugs, clean whitespace & more. Instant, in your browser.",
  keywords:    ["free online text tools","text tools online free","word counter online free","text converter online","GriffinKit text tools"],
  alternates:  { canonical: `${BASE_URL}/tools/text` },
  openGraph: {
    title:       "Free Online Text & Writing Tools | GriffinKit",
    description: "Free text tools online. No sign-up, instant results in your browser.",
    url:         `${BASE_URL}/tools/text`,
    siteName:    "GriffinKit",
    images:      [{ url: "/og-image.png", width: 1200, height: 630, alt: "Free Online Text Tools — GriffinKit" }],
  },
};

const textTools = TOOLS.filter(
  (t) => t.category === "Text & Writing" || t.slug === "password-generator" || t.slug === "markdown-to-html"
);

export default function TextToolsPage() {
  return (
    <CategoryPageShell
      heading="Free Online Text Tools — GriffinKit"
      intro="GriffinKit text tools work instantly in your browser with no sign-up needed. Count words and characters, convert between text cases, generate strong passwords, and convert Markdown to HTML — simple tools that just work."
      tools={textTools}
      breadcrumbLabel="Text Tools"
      breadcrumbSlug="text"
      schemaId="text"
    />
  );
}