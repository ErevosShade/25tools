import type { Metadata } from "next";
import { lookupTool } from "@/lib/tool-guide";
import { BASE_URL } from "@/lib/constants";

const SITE_NAME = "GriffinKit";

export function generateToolMetadata(slug: string): Metadata {
  const tool = lookupTool(slug);

  const canonicalUrl = `${BASE_URL}/tools/${tool.slug}`;
  const ogImageUrl = `${BASE_URL}/og-image.png`;
  const title = tool.metaTitle;
  const socialTitle = `${title} | ${SITE_NAME}`;
  const description = tool.metaDescription;

  return {
    title,
    description,
    keywords: tool.keywords,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${tool.name} — ${SITE_NAME}`,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [ogImageUrl],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}
