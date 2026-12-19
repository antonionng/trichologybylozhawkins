export function listingExcerpt(excerpt: string) {
  const trimmed = excerpt.replace(/\s+/g, " ").trim();
  let source = trimmed;

  if (/^a (calm, practical|clinical) .{0,40}guide\b/i.test(trimmed)) {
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

  if (source.length <= 160) return source;
  const window = source.slice(0, 160);
  const sentence = Math.max(
    window.lastIndexOf(". "),
    window.lastIndexOf("? "),
    window.lastIndexOf("! "),
  );
  if (sentence > 60) return window.slice(0, sentence + 1);
  const boundary = window.lastIndexOf(" ");
  return window.slice(0, boundary > 80 ? boundary : 160).trim();
}
