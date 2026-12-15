import type { BlogHighlight } from "@/lib/content";

export const BLOG_PAGE_SIZE = 9;

export type BlogSection = {
  type: string;
  text?: string;
  items?: string[];
};

export type BlogEntryRecord = {
  id: string;
  title: string;
  summary: string | null;
  slug: string;
  publishedAt: Date | null;
  createdAt: Date;
  meta: unknown;
};

export type BlogSlotRecord = {
  id: string;
  title: string;
  brief: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  metadata: unknown;
};

export type ContentSlotArticleRecord = {
  id: string;
  title: string;
  brief: string | null;
  createdAt: Date;
  publishedAt: Date | null;
  metadata: unknown;
  assets: Array<{
    type: string;
    mediaUrl?: string | null;
    variants?: Array<{
      copy?: string | null;
    }>;
  }>;
};

const mapEntryToBlogHighlight = (entry: BlogEntryRecord): BlogHighlight => {
  const meta = (entry.meta ?? {}) as Record<string, any>;
  return {
    id: entry.id,
    title: entry.title,
    excerpt: entry.summary || "",
    category: meta.category || "Article",
    slug: entry.slug,
    published: entry.publishedAt
      ? entry.publishedAt.toISOString().slice(0, 10)
      : entry.createdAt.toISOString().slice(0, 10),
    heroImage: meta.heroImage || undefined,
  };
};

const mapContentSlotToBlogHighlight = (slot: BlogSlotRecord): BlogHighlight => {
  const meta = (slot.metadata ?? {}) as Record<string, any>;
  return {
    id: slot.id,
    title: slot.title,
    excerpt: slot.brief || meta.excerpt || "",
    category: meta.category || "Article",
    slug: meta.slug || slot.id,
    published: slot.publishedAt
      ? slot.publishedAt.toISOString().slice(0, 10)
      : slot.createdAt.toISOString().slice(0, 10),
    heroImage: meta.heroImage || undefined,
  };
};

export function mergeBlogHighlights(
  entries: BlogEntryRecord[],
  slots: BlogSlotRecord[],
): BlogHighlight[] {
  const merged = new Map<string, BlogHighlight>();

  for (const entry of entries) {
    const item = mapEntryToBlogHighlight(entry);
    merged.set(item.slug, item);
  }

  for (const slot of slots) {
    const item = mapContentSlotToBlogHighlight(slot);
    if (!merged.has(item.slug)) {
      merged.set(item.slug, item);
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.published.localeCompare(a.published));
}

export function splitCopyIntoSections(copy: string): BlogSection[] {
  return copy
    .split(/\n{2,}/g)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((text) => ({ type: "paragraph", text }));
}

export function mapContentSlotToArticle(slot: ContentSlotArticleRecord) {
  const meta = (slot.metadata ?? {}) as Record<string, any>;
  const copyAsset = slot.assets.find((asset) => asset.type === "COPY");
  const primaryVariant = copyAsset?.variants?.[0];
  const sections = primaryVariant?.copy
    ? splitCopyIntoSections(primaryVariant.copy)
    : slot.brief
      ? [{ type: "paragraph", text: slot.brief }]
      : [];
  const imageAsset = slot.assets.find((asset) => asset.type === "IMAGE" && asset.mediaUrl);

  return {
    title: slot.title,
    category: meta.category || "Article",
    published: (slot.publishedAt ?? slot.createdAt).toISOString().slice(0, 10),
    readTime: meta.readTime || "5 min read",
    excerpt: slot.brief || meta.excerpt || "",
    heroImage: meta.heroImage || imageAsset?.mediaUrl || "",
    content: sections,
  };
}

export function normaliseSections(value: unknown): BlogSection[] {
  const rows = Array.isArray(value)
    ? value
    : value && typeof value === "object" && Array.isArray((value as { sections?: unknown }).sections)
      ? (value as { sections: unknown[] }).sections
      : [];

  return rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const record = row as Record<string, unknown>;
    const type = typeof record.type === "string" ? record.type : "paragraph";
    const text = typeof record.text === "string" ? record.text : undefined;
    const items = Array.isArray(record.items)
      ? record.items.filter((item): item is string => typeof item === "string")
      : undefined;
    return [{ type, text, items }];
  });
}

const FAQ_HEADING = /^frequently asked questions\.?$/i;

export function extractArticleFaqs(sections: BlogSection[]) {
  const faqs: { question: string; answer: string }[] = [];
  let inFaq = false;
  let question: string | null = null;
  let parts: string[] = [];

  const flush = () => {
    const answer = parts.join(" ").replace(/\s+/g, " ").trim();
    if (question && answer) faqs.push({ question, answer });
    question = null;
    parts = [];
  };

  for (const section of sections) {
    const text = (section.text ?? "").trim();
    if (section.type === "heading") {
      if (FAQ_HEADING.test(text)) {
        flush();
        inFaq = true;
        continue;
      }
      if (inFaq) {
        flush();
        break;
      }
      continue;
    }
    if (!inFaq) continue;
    if (section.type === "subheading") {
      flush();
      question = text;
      continue;
    }
    if (!question) continue;
    if ((section.type === "paragraph" || section.type === "callout") && text) {
      parts.push(text);
    }
    if (section.type === "list" && section.items?.length) {
      parts.push(section.items.join("; "));
    }
  }

  flush();
  return faqs;
}

export function sectionsToPlainText(sections: BlogSection[]) {
  return sections
    .map((section) => {
      if (section.type === "list" && section.items?.length) {
        return section.items.map((item) => `- ${item}`).join("\n");
      }
      return (section.text ?? "").trim();
    })
    .filter(Boolean)
    .join("\n\n");
}

export function parseBlogPage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw == null || raw === "") return 1;
  if (!/^[0-9]+$/.test(raw)) return Number.NaN;
  return Number(raw);
}

export function blogPageHref(page: number) {
  return page <= 1 ? "/blog" : `/blog?page=${page}`;
}

export function paginateItems<T>(items: T[], page: number, pageSize = BLOG_PAGE_SIZE) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  return {
    total,
    totalPages,
    page,
    items: start >= 0 ? items.slice(start, start + pageSize) : [],
  };
}
