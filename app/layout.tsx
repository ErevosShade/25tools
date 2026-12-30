import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./workspace.css";
import { Navbar, WorkspaceSidebar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { BASE_URL } from "@/lib/constants";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/jsonLd";

const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-inter",
  display:  "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default:  "GriffinKit — 100+ Free Online Tools for Developers",
    template: "%s | GriffinKit",
  },
  description:
    "100+ free online tools for developers, designers, and writers. Format JSON, compress images, merge PDFs, and more, with no sign-up.",
  keywords: [
    "free developer tools", "online tools", "json formatter",
    "image compressor", "pdf merger", "regex tester",
    "base64 encoder", "word counter", "griffinkit",
  ],
  authors:   [{ name: "GriffinKit", url: BASE_URL }],
  creator:   "GriffinKit",
  verification: {
    google: "0zjvvGzTzRVTnW3i_Dg6SF5RTx1iNn4IdgKF9T3uwjI",
  },
  publisher: "GriffinKit",

  openGraph: {
    type:        "website",
    locale:      "en_US",
    url:         BASE_URL,
    siteName:    "GriffinKit",
    title:       "GriffinKit — 100+ Free Online Tools for Developers",
    description: "100+ free online tools for developers, designers, and writers. Format JSON, compress images, merge PDFs, and more, with no sign-up.",
    images: [
      {
        url:    "/og-image.png",
        width:  1200,
        height: 630,
        alt:    "GriffinKit — Free Developer Tools",
      },
    ],
  },

  twitter: {
    card:        "summary_large_image",
    title:       "GriffinKit — 100+ Free Online Tools for Developers",
    description: "100+ free online tools for developers, designers, and writers. Format JSON, compress images, merge PDFs, and more, with no sign-up.",
    images:      ["/og-image.png"],
  },

  robots: {
    index:  true,
    follow: true,
    googleBot: {
      index:               true,
      follow:              true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet":       -1,
    },
  },

  icons:    { icon: "/icon.png?v=6", apple: "/icon.png?v=6" },
  manifest: "/site.webmanifest",

  alternates: {
    canonical: BASE_URL,
  },
};

export const viewport: Viewport = {
  themeColor:   "#161513",
  width:        "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html:
          `try{if(localStorage.getItem("theme")==="light"){document.documentElement.classList.remove("dark");document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#f7f5f0")}}catch{}`,
        }} />
        <link rel="search" type="application/opensearchdescription+xml" title="GriffinKit" href="/opensearch.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([generateOrganizationSchema(), generateWebSiteSchema()]),
          }}
        />
      </head>
      <body className="workspace-site antialiased">
        <a href="#main-content" className="workspace-skip">Skip to content</a>
        <div className="workspace-shell">
          <WorkspaceSidebar />
          <div className="workspace-main">
            <Navbar />
            <main id="main-content" tabIndex={-1}>{children}</main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}
