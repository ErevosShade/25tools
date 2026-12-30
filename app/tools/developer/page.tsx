import type { Metadata } from "next";
import { TOOLS} from "@/lib/tools";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";
const devTools = TOOLS.filter((t) => t.category === "Developer");

export const metadata: Metadata = {
  title:       "Free Online Developer Tools",
    description: `Explore ${devTools.length} free developer tools for formatting JSON, generating UUIDs, testing regular expressions, calculating permissions and more.`,
  keywords:    ["free online developer tools","developer tools online free","web developer tools online","coding tools online free","GriffinKit developer tools"],
  alternates:  { canonical: `${BASE_URL}/tools/developer` },
  openGraph: {
    title:       "Free Online Developer Tools | GriffinKit",
    description: `${devTools.length} free online developer tools. No sign-up, instant, runs in your browser.`,
    url:         `${BASE_URL}/tools/developer`,
    siteName:    "GriffinKit",
    images:      [{ url: "/og-image.png", width: 1200, height: 630, alt: "Free Online Developer Tools — GriffinKit" }],
  },
};

export default function DeveloperToolsPage() {
  return (
    <CategoryPageShell
      heading="Free Online Developer Tools — GriffinKit"
      intro={`Choose from ${devTools.length} free tools to format JSON, test regular expressions, compare text or build URLs. Most tools run locally. The URL shortener saves destinations on a server so other people can open your links.`}
      tools={devTools}
      breadcrumbLabel="Developer Tools"
      breadcrumbSlug="developer"
      schemaId="developer"
    />
  );
}
