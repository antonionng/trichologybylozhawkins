import type { Metadata } from "next";
import { siteContact } from "@/lib/siteContact";
import { isLegacyPublicHost, shouldForceProductionCanonical } from "@/lib/siteHost";

export const SITE_NAME = "Trichology Academy";
export const BRAND_NAME = "Lorraine Hawkins";
export const DEFAULT_SITE_URL = "https://trichologyacademy.co.uk";
export const DEFAULT_OG_IMAGE_PATH = "/og-image.png";
/** Pixel size of `public/og-image.png` (used in Open Graph metadata). */
export const DEFAULT_OG_IMAGE_WIDTH = 1024;
export const DEFAULT_OG_IMAGE_HEIGHT = 703;
export const DEFAULT_OG_IMAGE_ALT = "Lorraine Hawkins social share image";
export const DEFAULT_DESCRIPTION =
  "Clinical trichology education, scalp health guidance, consultations, and professional training with Lorraine Hawkins.";

type OpenGraphType = "website" | "article";

export type PageMetadataOptions = {
  path: string;
  title: string;
  description: string;
  imagePath?: string;
  imageAlt?: string;
  keywords?: string[];
  noIndex?: boolean;
  openGraphType?: OpenGraphType;
  publishedTime?: string;
  modifiedTime?: string;
};

export type FaqEntry = {
  question: string;
  answer: string;
};

export type BreadcrumbEntry = {
  name: string;
  path: string;
};

type JsonLdRecord = Record<string, unknown>;

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function getSiteUrl() {
  if (shouldForceProductionCanonical()) {
    return DEFAULT_SITE_URL;
  }

  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configuredUrl) {
    return DEFAULT_SITE_URL;
  }

  try {
    const parsed = new URL(configuredUrl);
    if (isLegacyPublicHost(parsed.hostname)) {
      return DEFAULT_SITE_URL;
    }
    return trimTrailingSlash(parsed.toString());
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function getSiteUrlObject() {
  return new URL(getSiteUrl());
}

export function toAbsoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }

  return new URL(pathOrUrl, `${getSiteUrl()}/`).toString();
}

export function buildCanonicalUrl(path: string) {
  return toAbsoluteUrl(path);
}

function buildRobots(noIndex?: boolean): Metadata["robots"] {
  if (noIndex) {
    return {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    };
  }

  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

function buildSocialImage(
  imagePath = DEFAULT_OG_IMAGE_PATH,
  imageAlt = DEFAULT_OG_IMAGE_ALT,
) {
  const stableImagePath =
    imagePath.includes("/storage/v1/object/sign/") || imagePath.includes("?token=")
      ? DEFAULT_OG_IMAGE_PATH
      : imagePath;

  const useDefaultOgDimensions = stableImagePath === DEFAULT_OG_IMAGE_PATH;
  return {
    url: toAbsoluteUrl(stableImagePath),
    width: useDefaultOgDimensions ? DEFAULT_OG_IMAGE_WIDTH : 1200,
    height: useDefaultOgDimensions ? DEFAULT_OG_IMAGE_HEIGHT : 630,
    alt: imageAlt,
  };
}

export function buildPageMetadata({
  path,
  title,
  description,
  imagePath,
  imageAlt,
  keywords,
  noIndex,
  openGraphType = "website",
  publishedTime,
  modifiedTime,
}: PageMetadataOptions): Metadata {
  const canonical = buildCanonicalUrl(path);
  const socialImage = buildSocialImage(imagePath, imageAlt);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: buildRobots(noIndex),
    openGraph: {
      type: openGraphType,
      locale: "en_GB",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [socialImage],
      publishedTime,
      modifiedTime,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage.url],
    },
  };
}

function buildPostalAddressJsonLd() {
  return {
    "@type": "PostalAddress",
    streetAddress: siteContact.streetAddress,
    addressLocality: siteContact.addressLocality,
    addressRegion: siteContact.addressRegion,
    postalCode: siteContact.postalCode,
    addressCountry: siteContact.addressCountry,
  };
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "Organization"],
    "@id": `${siteUrl}#organization`,
    name: SITE_NAME,
    alternateName: "The Trichology Academy",
    url: siteUrl,
    description: DEFAULT_DESCRIPTION,
    email: siteContact.email,
    telephone: siteContact.phoneE164,
    logo: {
      "@type": "ImageObject",
      url: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH),
    },
    address: buildPostalAddressJsonLd(),
    sameAs: [siteContact.instagramUrl.split("?")[0]],
  };
}

export function buildClinicJsonLd() {
  const clinicUrl = buildCanonicalUrl("/clinic");

  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "HealthAndBeautyBusiness"],
    "@id": `${clinicUrl}#clinic`,
    name: siteContact.clinicName,
    url: clinicUrl,
    email: siteContact.email,
    telephone: siteContact.phoneE164,
    address: buildPostalAddressJsonLd(),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Wednesday", "Thursday"],
        opens: "10:00",
        closes: "17:00",
      },
    ],
    parentOrganization: {
      "@id": `${getSiteUrl()}#organization`,
    },
  };
}

export function buildPersonJsonLd() {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}#person`,
    name: BRAND_NAME,
    url: buildCanonicalUrl("/about"),
    jobTitle: "Trichologist",
    description: "Trichologist and educator at The Trichology Academy in Knutsford.",
    telephone: siteContact.phoneE164,
    email: siteContact.email,
    workLocation: {
      "@type": "Place",
      name: siteContact.clinicName,
      address: buildPostalAddressJsonLd(),
    },
    worksFor: {
      "@id": `${siteUrl}#organization`,
    },
    sameAs: [siteContact.instagramUrl.split("?")[0]],
  };
}

export function buildWebsiteJsonLd() {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}#website`,
    name: SITE_NAME,
    url: siteUrl,
    description: DEFAULT_DESCRIPTION,
    publisher: {
      "@id": `${siteUrl}#organization`,
    },
  };
}

export function buildArticleJsonLd({
  path,
  headline,
  description,
  image,
  datePublished,
  dateModified,
}: {
  path: string;
  headline: string;
  description: string;
  image?: string | null;
  datePublished?: string;
  dateModified?: string;
}) {
  const siteUrl = getSiteUrl();
  const published = datePublished;
  const modified = dateModified || datePublished;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${buildCanonicalUrl(path)}#article`,
    headline,
    description,
    image: image ? [toAbsoluteUrl(image)] : undefined,
    datePublished: published,
    dateModified: modified,
    inLanguage: "en-GB",
    author: {
      "@type": "Person",
      "@id": `${siteUrl}#person`,
      name: BRAND_NAME,
      url: buildCanonicalUrl("/about"),
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}#organization`,
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": buildCanonicalUrl(path),
    },
  };
}

export function buildProductJsonLd({
  path,
  name,
  description,
  image,
  price,
  currency = "GBP",
}: {
  path: string;
  name: string;
  description: string;
  image?: string | null;
  price?: number;
  currency?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${buildCanonicalUrl(path)}#product`,
    name,
    description,
    image: image ? [toAbsoluteUrl(image)] : undefined,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers:
      typeof price === "number"
        ? {
            "@type": "Offer",
            price,
            priceCurrency: currency,
            url: buildCanonicalUrl(path),
          }
        : undefined,
  };
}

export function buildCourseJsonLd({
  path,
  name,
  description,
  image,
  providerName = SITE_NAME,
  price,
  priceCurrency = "GBP",
  unitText,
  courseMode,
}: {
  path: string;
  name: string;
  description: string;
  image?: string | null;
  providerName?: string;
  price?: number | null;
  priceCurrency?: string;
  unitText?: string;
  courseMode?: "Online" | "Onsite" | "Blended";
}) {
  const siteUrl = getSiteUrl();
  const offerPrice =
    typeof price === "number" && Number.isFinite(price) ? Math.round(price * 100) / 100 : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${buildCanonicalUrl(path)}#course`,
    name,
    description,
    image: image ? [toAbsoluteUrl(image)] : undefined,
    inLanguage: "en-GB",
    provider: {
      "@type": "EducationalOrganization",
      "@id": `${siteUrl}#organization`,
      name: providerName,
      url: siteUrl,
    },
    instructor: {
      "@type": "Person",
      "@id": `${siteUrl}#person`,
      name: BRAND_NAME,
    },
    offers:
      offerPrice == null
        ? undefined
        : {
            "@type": "Offer",
            url: buildCanonicalUrl(path),
            price: offerPrice,
            priceCurrency,
            availability: "https://schema.org/InStock",
            category: offerPrice > 0 ? "Paid" : "Free",
            unitText,
          },
    hasCourseInstance: courseMode
      ? {
          "@type": "CourseInstance",
          courseMode,
          instructor: {
            "@type": "Person",
            "@id": `${siteUrl}#person`,
            name: BRAND_NAME,
          },
        }
      : undefined,
  };
}

export function buildFaqJsonLd(path: string, faqs: FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${buildCanonicalUrl(path)}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  path: string,
  items: BreadcrumbEntry[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${buildCanonicalUrl(path)}#breadcrumbs`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function cleanJsonLd<T extends JsonLdRecord>(value: T): T {
  return JSON.parse(
    JSON.stringify(value, (_key, entry) => {
      if (entry === undefined || entry === null) {
        return undefined;
      }
      return entry;
    }),
  ) as T;
}
