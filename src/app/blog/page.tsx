export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { ConsultationCta } from "@/components/sections/ConsultationCta";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { blogHighlights, type BlogHighlight } from "@/lib/content";
import {
  blogPageHref,
  paginateItems,
  parseBlogPage,
} from "@/lib/blogCatalog";
import { getTopicAccent } from "@/lib/topicAccents";
import { buildPageMetadata } from "@/lib/seo";
import { listPublishedBlogPosts } from "@/server/content/publishedBlog";

export { mergeBlogHighlights } from "@/lib/blogCatalog";

const BLOG_DESCRIPTION =
  "Evidence-based articles from Lorraine Hawkins on scalp health, hair loss, consultations, and trichology practice.";

type BlogSearchParams = { page?: string | string[] };

type BlogPageProps = {
  searchParams?: BlogSearchParams | Promise<BlogSearchParams>;
};

async function getBlogPosts(): Promise<BlogHighlight[]> {
  try {
    const posts = await listPublishedBlogPosts();
    if (posts.length > 0) {
      return posts.map((post) => ({
        id: post.id,
        title: post.title,
        excerpt: listingExcerpt(post.excerpt),
        category: post.category,
        slug: post.slug,
        published: post.published,
        heroImage: post.heroImage,
      }));
    }
  } catch {
    // Use the bundled highlights when the CMS cannot be reached.
  }

  return blogHighlights.map((post) => ({ ...post, excerpt: listingExcerpt(post.excerpt) }));
}

function listingExcerpt(excerpt: string) {
  const cleaned = excerpt
    .replace(/^A calm, practical chair guide[^.]*\.\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
  const source = cleaned || excerpt.trim();
  if (source.length <= 148) return source;
  const cut = source.slice(0, 148);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary > 80 ? cut.slice(0, boundary) : cut).trim()}.`;
}

async function loadBlogPage(searchParams: BlogPageProps["searchParams"]) {
  const resolved = searchParams ? await searchParams : {};
  const requested = parseBlogPage(resolved.page);
  const posts = await getBlogPosts();
  const { totalPages, total } = paginateItems(posts, 1);
  return { requested, posts, totalPages, total, rawPage: resolved.page };
}

export async function generateMetadata({ searchParams }: BlogPageProps): Promise<Metadata> {
  const { requested, totalPages } = await loadBlogPage(searchParams);
  if (!Number.isFinite(requested) || requested < 1 || requested > totalPages) {
    return buildPageMetadata({
      path: "/blog",
      title: "Knowledge Hub",
      description: BLOG_DESCRIPTION,
      noIndex: true,
    });
  }

  const path = blogPageHref(requested);
  return buildPageMetadata({
    path,
    title: requested === 1 ? "Knowledge Hub" : `Knowledge Hub, page ${requested}`,
    description:
      requested === 1
        ? BLOG_DESCRIPTION
        : `Page ${requested} of the Knowledge Hub. ${BLOG_DESCRIPTION}`,
    keywords: [
      "trichology blog",
      "scalp health articles",
      "hair loss advice",
      "knowledge hub",
    ],
  });
}

function fmtDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-");
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${day?.padStart(2, "0") ?? "01"} ${months[Number(month) - 1] ?? month} ${year}`;
}

function BlogPagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const linkClass =
    "inline-flex items-center justify-center rounded-full border border-brand-graphite/15 px-4 py-2 text-sm font-semibold text-brand-graphite hover:border-brand-graphite/40";

  return (
    <nav aria-label="Knowledge Hub pages" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={blogPageHref(page - 1)} rel="prev" className={linkClass}>
          Previous
        </Link>
      ) : null}
      {pages.map((number) => (
        <Link
          key={number}
          href={blogPageHref(number)}
          aria-current={number === page ? "page" : undefined}
          className={
            number === page
              ? "inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-graphite text-sm font-semibold text-white"
              : "inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-graphite/15 text-sm font-semibold text-brand-graphite hover:border-brand-graphite/40"
          }
        >
          {number}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={blogPageHref(page + 1)} rel="next" className={linkClass}>
          Next
        </Link>
      ) : null}
    </nav>
  );
}

export default async function Blog({ searchParams }: BlogPageProps) {
  const { requested, posts, totalPages, total, rawPage } = await loadBlogPage(searchParams);
  if (!Number.isFinite(requested) || requested < 1 || requested > totalPages) {
    notFound();
  }
  if (rawPage != null && rawPage !== "" && requested === 1) {
    redirect("/blog");
  }

  const pagePosts = paginateItems(posts, requested).items;
  const [featured, ...rest] = pagePosts;

  return (
    <main className="min-h-screen">
      <BreadcrumbJsonLd
        path={blogPageHref(requested)}
        items={[
          { name: "Home", path: "/" },
          { name: "Knowledge Hub", path: "/blog" },
          ...(requested > 1
            ? [{ name: `Page ${requested}`, path: blogPageHref(requested) }]
            : []),
        ]}
      />
      {/* Hero */}
      <section className="border-b border-brand-graphite/15">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-salmon/[0.04]" />

        <Container className="relative pb-10 pt-14 sm:pb-12 sm:pt-20">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:items-start">
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-graphite/50">
                Knowledge Hub
              </p>
              <h1 className="font-serif text-5xl leading-[0.95] text-brand-graphite sm:text-6xl">
                Notes from the <em className="italic text-brand-navy">chair</em>
                <span className="salmon-stop">.</span>
              </h1>
              <p className="text-sm leading-relaxed text-brand-graphite/60">
                Evidence-based articles on hair loss, scalp health, and
                trichology practice, written by Lorraine from over 25 years
                in the hair industry.
              </p>
            </div>

            {/* Featured article */}
            {featured &&
              (() => {
                const accent = getTopicAccent(featured.category);
                return (
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="group block"
                  >
                    <div className="flex flex-col overflow-hidden rounded-2xl border border-brand-graphite/8 bg-white shadow-sm transition-all hover:shadow-md">
                      {featured.heroImage ? (
                        <div className="relative h-40 sm:h-48">
                          <img
                            src={featured.heroImage}
                            alt={featured.title}
                            className="h-full w-full object-cover"
                          />
                          {requested === 1 ? (
                            <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-graphite shadow-sm">
                              Featured
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <div
                          className={`h-32 bg-gradient-to-br ${accent.gradient} relative`}
                        >
                          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15" />
                          {requested === 1 ? (
                            <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-graphite shadow-sm">
                              Featured
                            </div>
                          ) : null}
                        </div>
                      )}
                      <div className="flex flex-1 flex-col gap-2 p-5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full ${accent.bg} px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${accent.text}`}
                          >
                            {featured.category}
                          </span>
                          <span className="text-[10px] text-brand-graphite/35">
                            {fmtDate(featured.published)}
                          </span>
                        </div>
                        <h2 className="font-display text-lg leading-snug text-brand-graphite transition-colors group-hover:text-brand-salmon">
                          {featured.title}
                        </h2>
                        <p className="line-clamp-3 text-sm leading-relaxed text-brand-graphite/55">
                          {featured.excerpt}
                        </p>
                        <span className="mt-auto text-xs font-semibold text-brand-salmon">
                          Read article &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })()}
          </div>

          {/* Supporting articles row (top 3) */}
          {rest.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.slice(0, 3).map((article) => {
                const accent = getTopicAccent(article.category);
                return (
                  <Link
                    key={article.id}
                    href={`/blog/${article.slug}`}
                    className="group block"
                  >
                    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-graphite/8 bg-white transition-all hover:border-brand-graphite/15 hover:shadow-md">
                      {article.heroImage ? (
                        <div className="h-32">
                          <img
                            src={article.heroImage}
                            alt={article.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className={`h-1 bg-gradient-to-r ${accent.gradient}`}
                        />
                      )}
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full ${accent.bg} px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${accent.text}`}
                          >
                            {article.category}
                          </span>
                          <span className="text-[10px] text-brand-graphite/35">
                            {fmtDate(article.published)}
                          </span>
                        </div>
                        <h3 className="font-display text-base leading-snug text-brand-graphite transition-colors group-hover:text-brand-salmon">
                          {article.title}
                        </h3>
                        <p className="flex-1 line-clamp-2 text-xs leading-relaxed text-brand-graphite/50">
                          {article.excerpt}
                        </p>
                        <span className="mt-auto text-[11px] font-semibold text-brand-salmon">
                          Read &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      {/* All remaining articles */}
      {rest.length > 3 && (
        <section className="bg-white py-12">
          <Container>
            <h2 className="mb-8 font-display text-2xl text-brand-graphite">
              More articles
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.slice(3).map((article) => {
                const accent = getTopicAccent(article.category);
                return (
                  <Link
                    key={article.id}
                    href={`/blog/${article.slug}`}
                    className="group block"
                  >
                    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-graphite/8 bg-white transition-all hover:border-brand-graphite/15 hover:shadow-md">
                      {article.heroImage ? (
                        <div className="h-36">
                          <img
                            src={article.heroImage}
                            alt={article.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className={`h-1 bg-gradient-to-r ${accent.gradient}`}
                        />
                      )}
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full ${accent.bg} px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${accent.text}`}
                          >
                            {article.category}
                          </span>
                          <span className="text-[10px] text-brand-graphite/35">
                            {fmtDate(article.published)}
                          </span>
                        </div>
                        <h3 className="font-display text-base leading-snug text-brand-graphite transition-colors group-hover:text-brand-salmon">
                          {article.title}
                        </h3>
                        <p className="flex-1 line-clamp-2 text-xs leading-relaxed text-brand-graphite/50">
                          {article.excerpt}
                        </p>
                        <span className="mt-auto text-[11px] font-semibold text-brand-salmon">
                          Read &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      <section className="bg-white pb-12">
        <Container className="space-y-4">
          <p className="text-center text-sm text-brand-graphite/55">
            Page {requested} of {totalPages}. {total} articles, newest first.
          </p>
          <BlogPagination page={requested} totalPages={totalPages} />
        </Container>
      </section>

      <ConsultationCta />
    </main>
  );
}
