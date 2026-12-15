import type { MetadataRoute } from "next";
import { blogHighlights } from "@/lib/content";
import { keyPublicPages } from "@/lib/publicPages";
import { getSiteUrl } from "@/lib/seo";
import { loadDiscoveryCatalog } from "@/server/content/discoveryCatalog";

export const dynamic = "force-dynamic";

type SitemapItem = MetadataRoute.Sitemap[number];

function toUrl(path: string) {
  return `${getSiteUrl()}${path}`;
}

function addEntry(
  entries: Map<string, SitemapItem>,
  path: string,
  lastModified?: Date | string | null,
  priority?: number,
  changeFrequency?: SitemapItem["changeFrequency"],
) {
  const url = toUrl(path);
  const existing = entries.get(url);
  const nextDate = lastModified ? new Date(lastModified) : null;
  const existingDate = existing?.lastModified ? new Date(existing.lastModified) : null;
  const mergedLastModified =
    existingDate && nextDate
      ? existingDate > nextDate
        ? existingDate
        : nextDate
      : nextDate ?? existingDate ?? undefined;

  entries.set(url, {
    url,
    ...(mergedLastModified ? { lastModified: mergedLastModified } : {}),
    priority: priority ?? existing?.priority,
    changeFrequency: changeFrequency ?? existing?.changeFrequency,
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = new Map<string, SitemapItem>();

  keyPublicPages.forEach((page) => {
    addEntry(entries, page.path, undefined, page.priority, page.changeFrequency);
  });

  try {
    const catalog = await loadDiscoveryCatalog();
    const posts = catalog.posts.length > 0 ? catalog.posts : null;

    if (!posts) {
      blogHighlights.forEach((entry) => {
        addEntry(entries, `/blog/${entry.slug}`, entry.published, 0.72, "monthly");
      });
    } else {
      posts.forEach((post) => {
        addEntry(entries, `/blog/${post.slug}`, post.modified, 0.72, "monthly");
      });
    }

    catalog.courses.forEach((course) => {
      addEntry(entries, course.path, course.updatedAt, 0.82, "weekly");
    });
    catalog.videos.forEach((video) => {
      addEntry(entries, video.path, video.updatedAt, 0.8, "weekly");
    });
    catalog.workshops.forEach((workshop) => {
      addEntry(entries, workshop.path, workshop.updatedAt, 0.78, "monthly");
    });
    catalog.conditions.forEach((condition) => {
      addEntry(entries, condition.path, condition.updatedAt, 0.76, "monthly");
    });
    catalog.products.forEach((product) => {
      addEntry(entries, `/shop/${product.slug}`, product.updatedAt, 0.7, "weekly");
    });
    catalog.quizzes.forEach((quiz) => {
      addEntry(entries, quiz.path, quiz.updatedAt, 0.68, "monthly");
    });
  } catch {
    blogHighlights.forEach((entry) => {
      addEntry(entries, `/blog/${entry.slug}`, entry.published, 0.72, "monthly");
    });
  }

  return Array.from(entries.values());
}
