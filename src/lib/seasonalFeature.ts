export type SeasonalFeature = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
};

/** Swap `id` to change the homepage feature: christmas, valentines, mothers-day, summer, back-to-school, black-friday. */
export const activeSeasonalFeatureId = "christmas";

export const seasonalFeatures: Record<string, SeasonalFeature> = {
  christmas: {
    id: "christmas",
    eyebrow: "Winter feature",
    title: "Winter scalps, and training for 2027",
    body: "Cold air, heating and hats can leave a scalp tight and itchy. Read the winter chair guide, then plan stylist training for the new year.",
    href: "/blog/itchy-scalp-in-winter-stylist-guide",
    cta: "Read the winter guide",
  },
  valentines: {
    id: "valentines",
    eyebrow: "Seasonal feature",
    title: "A quieter chair conversation",
    body: "Use the Knowledge Hub when a client asks about shedding, and keep the advice practical.",
    href: "/blog",
    cta: "Open the Knowledge Hub",
  },
  "mothers-day": {
    id: "mothers-day",
    eyebrow: "Seasonal feature",
    title: "Questions clients bring in spring",
    body: "Postpartum shedding and hormonal change are common chair conversations. Start with the published guides.",
    href: "/blog/postpartum-shedding-timeline-stylists",
    cta: "Read the postpartum guide",
  },
  summer: {
    id: "summer",
    eyebrow: "Seasonal feature",
    title: "Sun, sweat and the summer scalp",
    body: "Use the condition library when heat and product build-up change what you see at the chair.",
    href: "/education/conditions",
    cta: "Open the condition library",
  },
  "back-to-school": {
    id: "back-to-school",
    eyebrow: "Seasonal feature",
    title: "Start the year with chair-side training",
    body: "Salon Trichology Essentials is the starting course for stylists and salon owners.",
    href: "/education/salon-trichology-essentials",
    cta: "View the course",
  },
  "black-friday": {
    id: "black-friday",
    eyebrow: "Seasonal feature",
    title: "Training for the salon team",
    body: "See the current course prices and message us about on-site salon training.",
    href: "/education",
    cta: "See the courses",
  },
};

export function getActiveSeasonalFeature() {
  return seasonalFeatures[activeSeasonalFeatureId] ?? seasonalFeatures.christmas;
}
