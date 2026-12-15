import { prisma } from "@/server/db/client";
import { requestCache } from "@/lib/requestCache";
import { parseDisplayedPrice } from "@/lib/prices";
import {
  publicCourseCatalogWhere,
  publicShopProductCatalogWhere,
  publicVideoCatalogWhere,
} from "@/lib/publicCatalog";
import { listPublishedBlogPosts, type PublishedBlogPost } from "@/server/content/publishedBlog";

export type DiscoveryLink = {
  slug: string;
  title: string;
  path: string;
  description: string;
  updatedAt: Date;
  price?: number;
  currency?: string;
  unitText?: string;
};

export type DiscoveryCatalog = {
  posts: PublishedBlogPost[];
  courses: DiscoveryLink[];
  videos: DiscoveryLink[];
  workshops: DiscoveryLink[];
  conditions: DiscoveryLink[];
  products: { slug: string; updatedAt: Date }[];
  quizzes: DiscoveryLink[];
};

function textValue(...values: Array<string | null | undefined>) {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return "";
}

function numericPrice(
  pricing: Array<{ amount: unknown; currency: string | null; isPrimary: boolean }>,
) {
  const row = pricing.find((item) => item.isPrimary) ?? pricing[0];
  if (!row) return {};
  const price = Number(row.amount);
  if (!Number.isFinite(price)) return {};
  return { price, currency: row.currency || "GBP" };
}

export const loadDiscoveryCatalog = requestCache(async (): Promise<DiscoveryCatalog> => {
  const [posts, courses, videos, workshops, conditions, products, quizzes] = await Promise.all([
    listPublishedBlogPosts(),
    prisma.course.findMany({
      where: publicCourseCatalogWhere(),
      select: {
        slug: true,
        title: true,
        subtitle: true,
        description: true,
        updatedAt: true,
        pricing: {
          select: { amount: true, currency: true, isPrimary: true },
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
      },
    }),
    prisma.videoProduct.findMany({
      where: publicVideoCatalogWhere(),
      select: {
        slug: true,
        title: true,
        subtitle: true,
        description: true,
        updatedAt: true,
        pricing: {
          select: { amount: true, currency: true, isPrimary: true },
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
      },
    }),
    prisma.workshop.findMany({
      where: { status: "PUBLISHED" },
      select: {
        slug: true,
        title: true,
        headline: true,
        summary: true,
        investment: true,
        updatedAt: true,
      },
    }),
    prisma.conditionReference.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, name: true, description: true, updatedAt: true },
    }),
    prisma.shopProduct.findMany({
      where: publicShopProductCatalogWhere(),
      select: { slug: true, updatedAt: true },
    }),
    prisma.quiz.findMany({
      where: { status: "PUBLISHED", isPublic: true, slug: { not: null } },
      select: { slug: true, title: true, description: true, updatedAt: true },
    }),
  ]);

  return {
    posts,
    courses: courses.map((course) => ({
      slug: course.slug,
      title: course.title,
      path: `/education/${course.slug}`,
      description: textValue(course.subtitle, course.description, course.title),
      updatedAt: course.updatedAt,
      ...numericPrice(course.pricing),
    })),
    videos: videos.map((video) => ({
      slug: video.slug,
      title: video.title,
      path: `/education/videos/${video.slug}`,
      description: textValue(video.subtitle, video.description, video.title),
      updatedAt: video.updatedAt,
      ...numericPrice(video.pricing),
    })),
    workshops: workshops.map((workshop) => {
      const parsed = parseDisplayedPrice(workshop.investment);
      return {
        slug: workshop.slug,
        title: workshop.title,
        path: `/education/workshops/${workshop.slug}`,
        description: textValue(workshop.headline, workshop.summary, workshop.title),
        updatedAt: workshop.updatedAt,
        price: parsed?.price,
        currency: parsed?.currency,
        unitText: parsed?.unitText,
      };
    }),
    conditions: conditions.map((condition) => ({
      slug: condition.slug,
      title: condition.name,
      path: `/education/conditions/${condition.slug}`,
      description: textValue(condition.description, condition.name),
      updatedAt: condition.updatedAt,
    })),
    products: products.map((product) => ({
      slug: product.slug,
      updatedAt: product.updatedAt,
    })),
    quizzes: quizzes.flatMap((quiz) =>
      quiz.slug
        ? [
            {
              slug: quiz.slug,
              title: quiz.title,
              path: `/quiz/${quiz.slug}`,
              description: textValue(quiz.description, quiz.title),
              updatedAt: quiz.updatedAt,
            },
          ]
        : [],
    ),
  };
});
