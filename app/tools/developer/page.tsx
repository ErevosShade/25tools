import type { Metadata } from "next";
import { TOOLS} from "@/lib/tools";
import { CategoryPageShell } from "@/components/tools/CategoryPageShell";
import { BASE_URL } from "@/lib/constants";
const devTools = TOOLS.filter((t) => t.category === "Developer");

export const metadata: Metadata = {
  title:       "Free Online Developer Tools",
  description: `${devTools.length} free online developer tools: JSON formatter, JWT decoder, UUID generator, regex tester, chmod calculator, Base64 encoder & more. Runs in your browser.`,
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
      intro={`GriffinKit gives developers instant access to ${devTools.length} free online tools — no sign-up, no install, no limits. From JSON formatting and JWT decoding to UUID generation and regex testing, every tool runs directly in your browser so your data never leaves your device.`}
      tools={devTools}
      breadcrumbLabel="Developer Tools"
      breadcrumbSlug="developer"
      schemaId="developer"
    />
  );
}