import type { Metadata } from "next";
import { TOOLS } from "@/lib/tools";
import { BASE_URL } from "@/lib/constants";

const SITE_NAME = "GriffinKit";
const MAX_CORE_TITLE_LEN = 47; // 47 + " | GriffinKit" (13) = 60 chars

/**
 * Format page title (without brand suffix, since root layout applies "%s | GriffinKit")
 * so the rendered <title> fits within Google's ~60-character limit without double-branding.
 */
export function formatSeoTitle(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\s*[|—–-]\s*GriffinKit\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= MAX_CORE_TITLE_LEN) {
    return cleaned;
  }

  const truncated = cleaned.slice(0, MAX_CORE_TITLE_LEN);
  const lastSpace = truncated.lastIndexOf(" ");
  const cut = lastSpace > 24 ? truncated.slice(0, lastSpace) : truncated;
  return cut
    .replace(/[—–\-:,|&]+$/, "")
    .replace(/\s+(?:&|and|or|for|with|to|in|on|of)$/i, "")
    .trim();
}

/**
 * Format meta description between 140 and 160 characters without redundant brand suffixes.
 */
export function formatSeoDescription(rawDesc: string): string {
  let desc = rawDesc
    .replace(/\s*[—–-]\s*GriffinKit\.?\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (desc.length < 135) {
    const hasFree = /\bfree\b/i.test(desc);
    const hasBrowser = /\bbrowser|client-side|locally\b/i.test(desc);
    const hasNoSignup = /\bno sign-?up\b/i.test(desc);

    let suffix = "";
    if (!hasBrowser && !hasNoSignup) {
      suffix = hasFree
        ? " Runs 100% in your browser with no sign-up."
        : " Free, private, and runs in your browser.";
    } else if (!hasNoSignup) {
      suffix = " No sign-up required.";
    } else if (!hasFree) {
      suffix = " 100% free and private.";
    }

    if (suffix) {
      desc = desc.endsWith(".") ? `${desc}${suffix}` : `${desc}.${suffix}`;
    }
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
      title: "Tool Not Found",
      description: "This tool could not be found on GriffinKit.",
    };
  }

  const canonicalUrl = `${BASE_URL}/tools/${tool.slug}`;
  const ogImageUrl = `${BASE_URL}/og-image.png`;
  const title = formatSeoTitle(tool.metaTitle);
  const socialTitle = `${title} | ${SITE_NAME}`;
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
