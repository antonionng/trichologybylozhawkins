import { describe, expect, it } from "vitest";
import {
  blogPageHref,
  extractArticleFaqs,
  paginateItems,
} from "@/lib/blogCatalog";
import { canonicalisePublicHref, linkifyText } from "@/lib/linkifyText";
import { buildLlmsDocument } from "@/lib/llmsDocument";
import { parseDisplayedPrice } from "@/lib/prices";

describe("blog catalogue helpers", () => {
  it("paginates newest-first posts onto distinct pages", () => {
    const posts = Array.from({ length: 24 }, (_, index) => `post-${index + 1}`);
    const page1 = paginateItems(posts, 1);
    const page2 = paginateItems(posts, 2);
    const page3 = paginateItems(posts, 3);

    expect(page1.totalPages).toBe(3);
    expect(page1.items).toHaveLength(9);
    expect(page2.items).toHaveLength(9);
    expect(page3.items).toEqual(["post-19", "post-20", "post-21", "post-22", "post-23", "post-24"]);
    expect(new Set([...page1.items, ...page2.items, ...page3.items]).size).toBe(24);
    expect(page1.items[0]).not.toBe(page2.items[0]);
  });

  it("builds crawlable page links", () => {
    expect(blogPageHref(1)).toBe("/blog");
    expect(blogPageHref(2)).toBe("/blog?page=2");
  });

  it("reads an FAQ section from article headings", () => {
    expect(
      extractArticleFaqs([
        { type: "heading", text: "Why winter matters" },
        { type: "paragraph", text: "Cold air dries the scalp." },
        { type: "heading", text: "Frequently asked questions" },
        { type: "subheading", text: "Why does the scalp itch in winter?" },
        { type: "paragraph", text: "Most often because the skin is drier." },
        { type: "heading", text: "Key takeaways" },
        { type: "paragraph", text: "Not an FAQ answer." },
      ]),
    ).toEqual([
      {
        question: "Why does the scalp itch in winter?",
        answer: "Most often because the skin is drier.",
      },
    ]);
  });
});

describe("crawlable article links", () => {
  it("turns bare academy urls into canonical links", () => {
    const segments = linkifyText(
      "See https://trichologyacademy.com/blog/flaky-scalp-dandruff-seborrhoeic-dermatitis-or-psoriasis.",
    );
    const link = segments.find((segment) => segment.kind === "link");
    expect(link).toMatchObject({
      kind: "link",
      href: "https://trichologyacademy.co.uk/blog/flaky-scalp-dandruff-seborrhoeic-dermatitis-or-psoriasis",
    });
    expect(canonicalisePublicHref("https://trichology.vercel.app/education/salon-trichology-essentials")).toBe(
      "https://trichologyacademy.co.uk/education/salon-trichology-essentials",
    );
  });
});

describe("llms documents", () => {
  it("describes the academy, the course price, and every article on the canonical host", () => {
    const text = buildLlmsDocument({
      siteUrl: "https://trichologyacademy.co.uk",
      posts: [
        {
          title: "Itchy scalp in winter",
          slug: "itchy-scalp-in-winter-stylist-guide",
          excerpt: "A chair guide for stylists.",
          published: "2026-12-15",
          sections: [{ type: "paragraph", text: "Cold air dries the scalp." }],
        },
      ],
      courses: [
        {
          title: "Salon Trichology Essentials",
          path: "/education/salon-trichology-essentials",
          description: "Essential hair and scalp knowledge for stylists and salon teams.",
          price: 99,
          currency: "GBP",
        },
      ],
      videos: [],
      workshops: [],
      conditions: [],
      quizzes: [],
    });

    expect(text).toContain("Lorraine Hawkins");
    expect(text).toContain("27 Regent Street");
    expect(text).toContain("Knutsford");
    expect(text).toContain("hairdressers and stylists");
    expect(text).toContain("Salon Trichology Essentials (£99)");
    expect(text).toContain(
      "https://trichologyacademy.co.uk/blog/itchy-scalp-in-winter-stylist-guide",
    );
    expect(text).not.toContain("trichologyacademy.com");
    expect(text).not.toContain("—");
    expect(text).not.toContain("AI-generated");
  });

  it("includes article text in the full brief", () => {
    const text = buildLlmsDocument(
      {
        siteUrl: "https://trichologyacademy.co.uk",
        posts: [
          {
            title: "Itchy scalp in winter",
            slug: "itchy-scalp-in-winter-stylist-guide",
            excerpt: "A chair guide.",
            published: "2026-12-15",
            sections: [{ type: "paragraph", text: "Cold air dries the scalp." }],
          },
        ],
        courses: [],
        videos: [],
        workshops: [],
        conditions: [],
        quizzes: [],
      },
      { full: true },
    );

    expect(text).toContain("Cold air dries the scalp.");
    expect(text).toContain("https://trichologyacademy.co.uk/llms.txt");
  });
});

describe("displayed prices", () => {
  it("reads prices already shown on course pages", () => {
    expect(parseDisplayedPrice("£99")).toEqual({ price: 99, currency: "GBP" });
    expect(parseDisplayedPrice("£1,250")).toEqual({ price: 1250, currency: "GBP" });
    expect(parseDisplayedPrice("£350 per participant")?.unitText).toBe("participant");
  });
});
