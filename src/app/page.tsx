import type { Metadata } from "next";
import { headers } from "next/headers";
import { prisma } from "@/server/db/client";
import type { VideoRow, CourseRow } from "@/components/sections/EducationShowcase";
import { HomeView } from "@/components/editorial/HomeView";
import { listPublishedBlogPosts } from "@/server/content/publishedBlog";
import { listingExcerpt } from "@/lib/listingExcerpt";
import { JsonLd } from "@/components/seo/JsonLd";
import { isClinicMarketingHost } from "@/lib/siteHost";
import { ClinicPageView } from "@/components/clinic/ClinicPageView";
import { clinicPageMetadata } from "@/lib/clinicPageMeta";
import { createSignedDownloadUrl } from "@/server/storage/supabase";
import {
  HOME_PRODUCT_FALLBACKS,
  VIDEO_HERO_PLACEHOLDER_BY_SLUG,
  VIDEO_HERO_PLACEHOLDER_DEFAULT,
  faqItems,
} from "@/lib/content";
import { FEATURED_PUBLIC_QUIZ_SLUG } from "@/lib/publicQuiz";
import { loadHomeShowcaseData } from "@/server/modules/home/showcase";
import { ensureFeaturedPublicQuizExists } from "@/server/modules/education/featuredPublicQuiz";
import { findHomepageFeaturedPublicQuizRecord } from "@/server/modules/education/publicQuizLookup";
import { getCurrentFeaturedLeadItem } from "@/server/modules/education/featuredLeadItem";
import { buildFaqJsonLd, buildPageMetadata } from "@/lib/seo";
import { publicCourseCatalogWhere, publicShopProductCatalogWhere, publicVideoCatalogWhere } from "@/lib/publicCatalog";

const academyHomeMetadata = buildPageMetadata({
  path: "/",
  title: "Lorraine Hawkins",
  description:
    "Clinical trichology education, scalp health guidance, consultations, and professional training for UK hair professionals and clients.",
  keywords: [
    "lorraine hawkins",
    "trichologist uk",
    "scalp health consultation",
    "trichology education",
    "hair loss support",
  ],
});

export async function generateMetadata(): Promise<Metadata> {
  if (isClinicMarketingHost(headers().get("host"))) {
    return clinicPageMetadata;
  }
  return academyHomeMetadata;
}

async function getShowcaseData() {
  return loadHomeShowcaseData({
    loadVideos: () =>
      prisma.videoProduct.findMany({
        where: publicVideoCatalogWhere(),
        include: {
          pricing: { where: { isPrimary: true }, take: 1 },
          heroMedia: true,
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
    loadCourses: () =>
      prisma.course.findMany({
        where: publicCourseCatalogWhere(),
        include: {
          pricing: { where: { isPrimary: true }, take: 1 },
          heroMedia: true,
          _count: { select: { modules: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    loadProducts: () =>
      prisma.shopProduct.findMany({
        where: publicShopProductCatalogWhere(),
        include: {
          heroMedia: true,
          images: { include: { media: true }, orderBy: { position: "asc" }, take: 1 },
        },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
    signUrl: createSignedDownloadUrl,
    videoFallbackBySlug: VIDEO_HERO_PLACEHOLDER_BY_SLUG,
    videoFallbackDefault: VIDEO_HERO_PLACEHOLDER_DEFAULT,
    productFallbacks: HOME_PRODUCT_FALLBACKS,
    onLoadError: (source, error) => {
      console.error(`[home-showcase] Failed to load ${source}`, error);
    },
  }) as Promise<{ videos: VideoRow[]; courses: CourseRow[]; products: any[] }>;
}

async function buildHomepageQuizBannerLead(slug: string) {
  const quiz = await findHomepageFeaturedPublicQuizRecord(slug);
  if (!quiz?.slug) return null;

  let heroUrl: string | null = null;
  if (quiz.heroMediaId) {
    const heroMedia = await prisma.mediaAsset.findUnique({
      where: { id: quiz.heroMediaId },
      select: { path: true },
    });
    if (heroMedia?.path) {
      try {
        heroUrl = await createSignedDownloadUrl(heroMedia.path);
      } catch {
        heroUrl = null;
      }
    }
  }

  const category = slug === FEATURED_PUBLIC_QUIZ_SLUG ? "Scalp guidance" : null;

  return {
    kind: "QUIZ" as const,
    slug: quiz.slug,
    title: quiz.title,
    description: quiz.description,
    category,
    heroUrl: heroUrl ?? quiz.cardImageUrl ?? null,
  };
}

async function buildHomepageVideoBannerLead(
  lead: Extract<
    Awaited<ReturnType<typeof getCurrentFeaturedLeadItem>>,
    { kind: "VIDEO" }
  >,
) {
  let heroUrl: string | null = null;

  if (lead.heroMedia?.path) {
    try {
      heroUrl = await createSignedDownloadUrl(lead.heroMedia.path);
    } catch {
      heroUrl = null;
    }
  }

  if (!heroUrl) {
    heroUrl =
      VIDEO_HERO_PLACEHOLDER_BY_SLUG[lead.slug] ??
      VIDEO_HERO_PLACEHOLDER_DEFAULT;
  }

  return {
    kind: "VIDEO" as const,
    slug: lead.slug,
    title: lead.title,
    subtitle: lead.subtitle,
    description: lead.description,
    category: lead.category,
    durationLabel: lead.durationMinutes
      ? `${lead.durationMinutes} mins`
      : "Self-paced",
    heroUrl,
  };
}

async function getHomepageFeaturedLead() {
  try {
    const lead = await getCurrentFeaturedLeadItem();
    if (lead?.kind === "QUIZ" && lead.slug) {
      const fromAdmin = await buildHomepageQuizBannerLead(lead.slug);
      if (fromAdmin) return fromAdmin;
    }
    if (lead?.kind === "VIDEO") {
      return buildHomepageVideoBannerLead(lead);
    }

    let quiz = await findHomepageFeaturedPublicQuizRecord(FEATURED_PUBLIC_QUIZ_SLUG);

    if (!quiz) {
      await ensureFeaturedPublicQuizExists(FEATURED_PUBLIC_QUIZ_SLUG);
      quiz = await findHomepageFeaturedPublicQuizRecord(FEATURED_PUBLIC_QUIZ_SLUG);
    }

    if (!quiz?.slug) return null;

    return buildHomepageQuizBannerLead(quiz.slug);
  } catch {
    return null;
  }
}

export default async function Home() {
  if (isClinicMarketingHost(headers().get("host"))) {
    return <ClinicPageView />;
  }

  const [{ courses, videos, products }, featuredLead, posts, workshops] = await Promise.all([
    getShowcaseData(),
    getHomepageFeaturedLead(),
    listPublishedBlogPosts().catch(() => []),
    prisma.workshop
      .findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, title: true, summary: true },
        orderBy: { updatedAt: "desc" },
        take: 3,
      })
      .catch(() => []),
  ]);

  return (
    <main>
      <JsonLd data={buildFaqJsonLd("/", faqItems)} />
      <HomeView
        courses={courses}
        videos={videos}
        products={(products as Array<{ slug: string; name?: string; title?: string; price: number }>).map((product) => ({
          slug: product.slug,
          name: product.name || product.title || product.slug,
          price: Number(product.price),
        }))}
        workshops={workshops}
        posts={posts.map((post) => ({ ...post, excerpt: listingExcerpt(post.excerpt) }))}
        quiz={
          featuredLead?.kind === "QUIZ"
            ? {
                kind: "QUIZ",
                slug: featuredLead.slug,
                title: featuredLead.title,
                description: featuredLead.description,
              }
            : null
        }
      />
    </main>
  );
}
