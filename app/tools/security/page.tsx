import type { Metadata } from "next";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";
import { TOOLS } from "@/lib/tools";

const title = "Password, JWT & Hash Tools";
const description = "Generate passwords and passphrases, inspect JWT claims or calculate a file checksum. Use sample tokens when testing a sign-in flow.";
const url = `${BASE_URL}/tools/security`;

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
      tools={TOOLS.filter((tool) => tool.category === "Security & Crypto")}
      breadcrumbLabel="Security & Crypto"
      breadcrumbSlug="security"
      schemaId="security"
    />
  );
}
