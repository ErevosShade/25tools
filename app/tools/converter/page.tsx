import type { Metadata } from "next";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";
import { TOOLS } from "@/lib/tools";

const title = "Data Format & Unit Converters";
const description = "Convert JSON to CSV for spreadsheets, translate YAML to JSON for an API or switch between units of length, speed and storage.";
const url = `${BASE_URL}/tools/converter`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: "GriffinKit", images: ["/og-image.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

export default function CategoryPage() {
  return (
    <CategoryPageShell
      heading={title}
      intro={description}
      tools={TOOLS.filter((tool) => tool.category === "Converter & Data")}
      breadcrumbLabel="Converter & Data"
      breadcrumbSlug="converter"
      schemaId="converter"
    />
  );
}
