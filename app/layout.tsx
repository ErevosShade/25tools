import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { BASE_URL } from "@/lib/constants";

const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-inter",
  display:  "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default:  "GriffinKit — 100 Free Tools for Developers & Creators",
    template: "%s | GriffinKit",
  },
  description:
    "100 free tools for developers and creators. No sign-up, no limits, runs in your browser.",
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
  icons: {
    icon:  "/icon.png?v=3",
    apple: "/icon.png?v=3",
  },

  openGraph: {
    type:        "website",
    locale:      "en_US",
    url:         BASE_URL,
    siteName:    "25tools",
    title:       "25tools — 20 Free Tools for Developers & Creators",
    description: "20 free tools for developers and creators. No sign-up, no limits, runs in your browser.",
    images: [
      {
        url:    "/og-image.png",
        width:  1200,
        height: 630,
        alt:    "25tools — Free Developer Tools",
      },
    ],
  },

  twitter: {
    card:        "summary_large_image",
    title:       "25tools — 20 Free Tools for Developers & Creators",
    description: "20 free tools for developers and creators. No sign-up, no limits, runs in your browser.",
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

  icons:    { icon: "/favicon.ico" },
  manifest: "/site.webmanifest",

  alternates: {
    canonical: BASE_URL,
  },
};

export const viewport: Viewport = {
  themeColor:   "#FFFFFF",
  width:        "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="dns-prefetch"  href="https://fonts.googleapis.com" />
        <link rel="preconnect"    href="https://fonts.googleapis.com" />
        <link rel="preconnect"    href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-dvh flex flex-col bg-white text-[#0A0A0A] antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}