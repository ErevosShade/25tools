import type { Metadata } from "next";
import { TOOLS } from "@/lib/tools";
import { BASE_URL } from "@/lib/constants";

const SITE_NAME = "GriffinKit";

/**
 * Format page title to fit Google's 50-60 character limit while including brand authority.
 */
export function formatSeoTitle(rawTitle: string): string {
  const title = rawTitle.trim();
  if (title.includes(SITE_NAME)) {
    return title.length > 60 ? `${title.slice(0, 57)}...` : title;
  }
  const withBrand = `${title} | ${SITE_NAME}`;
  if (withBrand.length <= 60) {
    return withBrand;
  }
  if (title.length <= 60) {
    return title;
  }
  return `${title.slice(0, 57)}...`;
}

/**
 * Format meta description between 140 and 160 characters (ideal 150-160 chars).
 */
export function formatSeoDescription(rawDesc: string): string {
  let desc = rawDesc.trim().replace(/\s+/g, " ");
  if (desc.length >= 140 && desc.length <= 160) {
    return desc;
  }
  if (desc.length < 140) {
    const suffix = " 100% free, private, and runs directly in your browser with no sign-up required.";
    desc = desc.endsWith(".") ? `${desc}${suffix}` : `${desc}.${suffix}`;
  }
  if (desc.length > 160) {
    const truncated = desc.slice(0, 157);
    const lastSpace = truncated.lastIndexOf(" ");
    return (lastSpace > 120 ? truncated.slice(0, lastSpace) : truncated) + "...";
  }
  return desc;
}

export function generateToolMetadata(slug: string): Metadata {
  const tool = TOOLS.find((t) => t.slug === slug);

  if (!tool) {
    return {
      title: `Tool Not Found | ${SITE_NAME}`,
      description: "This tool could not be found.",
    };
  }

  const canonicalUrl = `${BASE_URL}/tools/${tool.slug}`;
  const ogImageUrl = `${BASE_URL}/api/og?tool=${tool.slug}`;
  const title = formatSeoTitle(tool.metaTitle);
  const description = formatSeoDescription(tool.metaDescription);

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
      title,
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
      title,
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
