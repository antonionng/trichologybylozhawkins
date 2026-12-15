import { siteContact } from "@/lib/siteContact";
import { formatGbp } from "@/lib/prices";
import { keyPublicPages } from "@/lib/publicPages";
import { sectionsToPlainText, type BlogSection } from "@/lib/blogCatalog";

export type LlmsLink = {
  title: string;
  path: string;
  description: string;
  price?: number;
  currency?: string;
  unitText?: string;
};

export type LlmsPost = {
  title: string;
  slug: string;
  excerpt: string;
  published: string;
  sections: BlogSection[];
};

export type LlmsDocumentInput = {
  siteUrl: string;
  posts: LlmsPost[];
  courses: LlmsLink[];
  videos: LlmsLink[];
  workshops: LlmsLink[];
  conditions: LlmsLink[];
  quizzes: LlmsLink[];
};

function absolute(siteUrl: string, path: string) {
  return new URL(path, `${siteUrl}/`).toString();
}

function clip(text: string, max = 220) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary > 80 ? cut.slice(0, boundary) : cut).trim()}...`;
}

function joinList(items: string[]) {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function priceSuffix(item: LlmsLink) {
  if (typeof item.price !== "number" || !Number.isFinite(item.price)) return "";
  if ((item.currency ?? "GBP") !== "GBP") {
    return ` (${item.currency} ${item.price})`;
  }
  const amount = formatGbp(item.price);
  return item.unitText ? ` (${amount} per ${item.unitText})` : ` (${amount})`;
}

function linkLine(siteUrl: string, item: LlmsLink) {
  const description = clip(item.description);
  const detail = description ? `: ${description}` : "";
  return `- [${item.title}](${absolute(siteUrl, item.path)})${priceSuffix(item)}${detail}`;
}

function section(title: string, lines: string[]) {
  if (lines.length === 0) return "";
  return `## ${title}\n\n${lines.join("\n")}`;
}

export function buildLlmsDocument(input: LlmsDocumentInput, options?: { full?: boolean }) {
  const siteUrl = input.siteUrl.replace(/\/+$/, "");
  const courseNames = input.courses.map((course) => `${course.title}${priceSuffix(course)}`);
  const courseSentence = courseNames.length
    ? `Online courses include ${joinList(courseNames)}.`
    : "Online trichology courses for hairdressers and stylists are listed on the education page.";

  const summary = [
    "The Trichology Academy is the online trichology training of Lorraine Hawkins, trichologist, at 27 Regent Street, Knutsford.",
    "Training is for hairdressers and stylists.",
    courseSentence,
  ].join(" ");

  const detail = [
    `Lorraine Hawkins teaches scalp health, hair loss, and consultation skills.`,
    `The clinic is at ${siteContact.streetAddress}, ${siteContact.addressLocality}, ${siteContact.postalCode}.`,
    `Consultations run on ${siteContact.consultationDaysLabel}.`,
    `Telephone: ${siteContact.phoneDisplay}. Email: ${siteContact.email}.`,
  ].join(" ");

  const keyPages = keyPublicPages
    .filter((page) => !["/privacy", "/terms", "/cookies"].includes(page.path))
    .map((page) => `- [${page.title}](${absolute(siteUrl, page.path)}): ${page.summary}`);

  const legal = keyPublicPages
    .filter((page) => ["/privacy", "/terms", "/cookies"].includes(page.path))
    .map((page) => `- [${page.title}](${absolute(siteUrl, page.path)}): ${page.summary}`);

  const articles = input.posts.map((post) => {
    const url = absolute(siteUrl, `/blog/${post.slug}`);
    if (!options?.full) {
      const excerpt = clip(post.excerpt || post.title);
      return `- [${post.title}](${url}): ${excerpt} Published ${post.published}.`;
    }
    const body = sectionsToPlainText(post.sections);
    return [
      `### ${post.title}`,
      "",
      `- URL: ${url}`,
      `- Published: ${post.published}`,
      post.excerpt ? `- Summary: ${clip(post.excerpt, 400)}` : "",
      body ? `\n${body}` : "",
    ]
      .filter((line) => line !== "")
      .join("\n");
  });

  const parts = [
    "# The Trichology Academy",
    "",
    `> ${summary}`,
    "",
    detail,
    "",
    section("Key pages", keyPages),
    section("Courses", input.courses.map((item) => linkLine(siteUrl, item))),
    section("Video courses", input.videos.map((item) => linkLine(siteUrl, item))),
    section("Workshops", input.workshops.map((item) => linkLine(siteUrl, item))),
    section("Condition guides", input.conditions.map((item) => linkLine(siteUrl, item))),
    section("Quizzes", input.quizzes.map((item) => linkLine(siteUrl, item))),
    section(options?.full ? "Knowledge Hub articles" : "Blog articles", articles),
    section("Policies", [
      ...legal,
      `- [Full site brief](${absolute(siteUrl, options?.full ? "/llms.txt" : "/llms-full.txt")}): ${
        options?.full
          ? "Short index of the same pages."
          : "Same index, with the full text of every published article."
      }`,
    ]),
  ];

  return `${parts.filter(Boolean).join("\n\n")}\n`;
}
