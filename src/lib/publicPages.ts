export type PublicPage = {
  path: string;
  title: string;
  summary: string;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
};

/** Indexable marketing pages. Priorities match the public sitemap. */
export const keyPublicPages: PublicPage[] = [
  {
    path: "/",
    title: "Home",
    summary:
      "Clinical trichology education, consultations, and professional training with Lorraine Hawkins.",
    priority: 1,
    changeFrequency: "weekly",
  },
  {
    path: "/about",
    title: "About Lorraine Hawkins",
    summary: "Lorraine Hawkins, trichologist and educator, and her approach to scalp health.",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/services",
    title: "Services",
    summary: "Clinical consultations, scalp assessments, and salon team training.",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/clinic",
    title: "Knutsford clinic",
    summary: "In-person hair and scalp consultations at 27 Regent Street, Knutsford.",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/contact",
    title: "Contact",
    summary: "Consultation and training enquiries.",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/education",
    title: "Education",
    summary: "Online trichology courses, video lessons, and workshops for hair professionals.",
    priority: 0.95,
    changeFrequency: "weekly",
  },
  {
    path: "/education/videos",
    title: "Video courses",
    summary: "Condition-specific video training for hairdressers and stylists.",
    priority: 0.9,
    changeFrequency: "weekly",
  },
  {
    path: "/education/workshops",
    title: "Workshops",
    summary: "In-person trichology workshops for salon teams.",
    priority: 0.85,
    changeFrequency: "weekly",
  },
  {
    path: "/education/conditions",
    title: "Condition library",
    summary: "Reference guides to common hair and scalp conditions.",
    priority: 0.85,
    changeFrequency: "weekly",
  },
  {
    path: "/blog",
    title: "Knowledge Hub",
    summary: "Articles on scalp health, hair loss, and trichology practice for stylists.",
    priority: 0.9,
    changeFrequency: "weekly",
  },
  {
    path: "/shop",
    title: "Shop",
    summary: "Scalp care and supporting products.",
    priority: 0.75,
    changeFrequency: "weekly",
  },
  {
    path: "/privacy",
    title: "Privacy",
    summary: "Privacy notice.",
    priority: 0.2,
    changeFrequency: "yearly",
  },
  {
    path: "/terms",
    title: "Terms",
    summary: "Terms of use.",
    priority: 0.2,
    changeFrequency: "yearly",
  },
  {
    path: "/cookies",
    title: "Cookies",
    summary: "Cookie notice.",
    priority: 0.2,
    changeFrequency: "yearly",
  },
];
