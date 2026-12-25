import type { Metadata } from "next";
import { ToolsClient } from "./ToolsClient";

export const metadata: Metadata = {
  title:       "All 100+ Free Online Tools",
  description: "Browse 100+ free online developer, PDF, image, text, and converter tools. Format JSON, compress images, merge PDFs, and more — 100% client-side, no sign-up.",
  alternates: {
    canonical: "https://griffinkit.tech/tools",
  },
  openGraph: {
    title:       "All 100+ Free Online Tools | GriffinKit",
    description: "Browse 100+ free online developer, PDF, image, text, and converter tools. 100% client-side with no sign-up.",
    url:         "https://griffinkit.tech/tools",
    siteName:    "GriffinKit",
    images:      [{ url: "/og-image.png", width: 1200, height: 630, alt: "GriffinKit — All Free Online Tools" }],
  },
};

export default function ToolsPage() {
  return <ToolsClient />;
}