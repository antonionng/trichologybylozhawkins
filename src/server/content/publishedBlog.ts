import { prisma } from "@/server/db/client";
import { requestCache } from "@/lib/requestCache";
import {
  mapContentSlotToArticle,
  normaliseSections,
  type BlogSection,
  type ContentSlotArticleRecord,
} from "@/lib/blogCatalog";

export type PublishedBlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  published: string;
  publishedAt: Date;
  modified: Date;
  readTime: string;
  heroImage?: string;
  sections: BlogSection[];
};

function asRecord(value: unknown): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, any>)
    : {};
}

function laterDate(left: Date, right: Date) {
  return left > right ? left : right;
}

export const listPublishedBlogPosts = requestCache(async (): Promise<PublishedBlogPost[]> => {
  const collection = await prisma.collection.findUnique({
    where: { slug: "blog-posts" },
    select: { id: true },
  });

  const [entries, slots] = await Promise.all([
    collection
      ? prisma.entry.findMany({
          where: { collectionId: collection.id, status: "PUBLISHED" },
          select: {
            id: true,
            slug: true,
            title: true,
            summary: true,
            content: true,
            meta: true,
            publishedAt: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : Promise.resolve([]),
    prisma.contentSlot.findMany({
      where: { channel: "BLOG", status: "PUBLISHED" },
      include: {
        assets: {
          orderBy: { createdAt: "asc" },
          include: {
            variants: { orderBy: { createdAt: "asc" } },
          },
        },
      },
    }),
  ]);

  const merged = new Map<string, PublishedBlogPost>();

  for (const entry of entries) {
    const meta = asRecord(entry.meta);
    const publishedAt = entry.publishedAt ?? entry.createdAt;
    const heroImage = typeof meta.heroImage === "string" ? meta.heroImage : undefined;
    merged.set(entry.slug, {
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      excerpt: entry.summary || "",
      category: typeof meta.category === "string" && meta.category ? meta.category : "Article",
      published: publishedAt.toISOString().slice(0, 10),
      publishedAt,
      modified: laterDate(entry.updatedAt, publishedAt),
      readTime: typeof meta.readTime === "string" && meta.readTime ? meta.readTime : "5 min read",
      heroImage,
      sections: normaliseSections(entry.content),
    });
  }

  for (const slot of slots) {
    const meta = asRecord(slot.metadata);
    const slug = typeof meta.slug === "string" && meta.slug ? meta.slug : slot.id;
    const publishedAt = slot.publishedAt ?? slot.createdAt;
    const modified = laterDate(slot.updatedAt, publishedAt);
    const existing = merged.get(slug);
    if (existing) {
      if (modified > existing.modified) existing.modified = modified;
      continue;
    }

    const article = mapContentSlotToArticle(slot as ContentSlotArticleRecord);
    merged.set(slug, {
      id: slot.id,
      slug,
      title: article.title,
      excerpt: article.excerpt,
      category: article.category,
      published: article.published,
      publishedAt,
      modified,
      readTime: article.readTime,
      heroImage: article.heroImage || undefined,
      sections: article.content,
    });
  }

  return Array.from(merged.values()).sort((a, b) => {
    const byPublished = b.published.localeCompare(a.published);
    if (byPublished !== 0) return byPublished;
    return b.modified.getTime() - a.modified.getTime();
  });
});

export async function getPublishedBlogPost(slug: string) {
  const posts = await listPublishedBlogPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}
