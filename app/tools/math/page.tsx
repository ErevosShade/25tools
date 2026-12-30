import type { Metadata } from "next";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";
import { TOOLS } from "@/lib/tools";

const title = "Date, Time & Math Calculators";
const description = "Count days between dates, compare time zones or calculate a percentage change. Use the timers to track work sessions and lap times.";
const url = `${BASE_URL}/tools/math`;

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
      tools={TOOLS.filter((tool) => tool.category === "Date, Time & Math")}
      breadcrumbLabel="Date, Time & Math"
      breadcrumbSlug="math"
      schemaId="math"
    />
  );
}
