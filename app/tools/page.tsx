import type { Metadata } from "next";
import { ToolsClient } from "./ToolsClient";

export const metadata: Metadata = {
  title:       "All Free Online Tools — GriffinKit",
  description: "Browse free online developer, PDF, image, and text tools. JSON formatter, image compressor, PDF merger, regex tester, JWT decoder and more. 100% client-side, no sign-up required.",
  alternates: {
    canonical: "https://griffinkit.tech/tools",
  },
};

export default function ToolsPage() {
  return <ToolsClient />;
}