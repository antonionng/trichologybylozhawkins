export function listingExcerpt(excerpt: string) {
  const trimmed = excerpt.replace(/\s+/g, " ").trim();
  let source = trimmed;

  if (/^a calm, practical chair guide\b/i.test(trimmed)) {
    const colon = trimmed.indexOf(":");
    const period = trimmed.indexOf(".");
    const cutAt =
      colon > 0 && (period < 0 || colon < period) ? colon : period;
    if (cutAt > 0 && cutAt < trimmed.length - 1) {
      source = trimmed.slice(cutAt + 1).trim();
    }
  }

  if (!source) source = trimmed;
  source = source.charAt(0).toUpperCase() + source.slice(1);
  if (source.length <= 148) return source;
  const cut = source.slice(0, 148);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary > 80 ? cut.slice(0, boundary) : cut).trim()}.`;
}
