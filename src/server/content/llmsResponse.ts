import { blogHighlights } from "@/lib/content";
import { buildLlmsDocument, type LlmsLink, type LlmsPost } from "@/lib/llmsDocument";
import { getSiteUrl } from "@/lib/seo";
import { loadDiscoveryCatalog } from "@/server/content/discoveryCatalog";
import type { PublishedBlogPost } from "@/server/content/publishedBlog";

function toLlmsPost(post: PublishedBlogPost): LlmsPost {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    published: post.published,
    sections: post.sections,
  };
}

function toLlmsLink(item: {
  title: string;
  path: string;
  description: string;
  price?: number;
  currency?: string;
  unitText?: string;
}): LlmsLink {
  return item;
}

export async function renderLlmsText(full: boolean) {
  let posts: LlmsPost[] = blogHighlights.map((post) => ({
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    published: post.published,
    sections: [],
  }));
  let courses: LlmsLink[] = [];
  let videos: LlmsLink[] = [];
  let workshops: LlmsLink[] = [];
  let conditions: LlmsLink[] = [];
  let quizzes: LlmsLink[] = [];

  try {
    const catalog = await loadDiscoveryCatalog();
    if (catalog.posts.length > 0) {
      posts = catalog.posts.map(toLlmsPost);
    }
    courses = catalog.courses.map(toLlmsLink);
    videos = catalog.videos.map(toLlmsLink);
    workshops = catalog.workshops.map(toLlmsLink);
    conditions = catalog.conditions.map(toLlmsLink);
    quizzes = catalog.quizzes.map(toLlmsLink);
  } catch {
    // Keep the static brief when the CMS is unavailable.
  }

  const body = buildLlmsDocument(
    {
      siteUrl: getSiteUrl(),
      posts,
      courses,
      videos,
      workshops,
      conditions,
      quizzes,
    },
    { full },
  );

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
