export type TextSegment =
  | { kind: "text"; text: string }
  | { kind: "link"; text: string; href: string };

const TRAILING_PUNCTUATION = /[),.;:!?]+$/;
const CANONICAL_HOST = "trichologyacademy.co.uk";

const TOKEN =
  /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)|(https?:\/\/[^\s<>"']+)|(?<![/\w])(\/(?:blog|education|quiz|shop|clinic|about|services|contact)(?:\/[a-z0-9-]+)+)/gi;

export function canonicalisePublicHref(raw: string) {
  if (raw.startsWith("/")) return raw;

  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    const legacyAcademy =
      host === "trichologyacademy.com" ||
      host === "www.trichologyacademy.com" ||
      host.endsWith(".vercel.app");
    if (legacyAcademy) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
    }
    return url.toString();
  } catch {
    return raw;
  }
}

export function linkifyText(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const pattern = new RegExp(TOKEN.source, "gi");
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    const index = match.index;
    if (index > last) {
      segments.push({ kind: "text", text: input.slice(last, index) });
    }

    if (match[1] && match[2]) {
      segments.push({
        kind: "link",
        text: match[1],
        href: canonicalisePublicHref(match[2]),
      });
    } else {
      const raw = match[3] ?? match[4] ?? "";
      const trimmed = raw.replace(TRAILING_PUNCTUATION, "");
      const trailing = raw.slice(trimmed.length);
      segments.push({
        kind: "link",
        text: trimmed,
        href: canonicalisePublicHref(trimmed),
      });
      if (trailing) segments.push({ kind: "text", text: trailing });
    }

    last = index + match[0].length;
    if (match[0].length === 0) pattern.lastIndex += 1;
  }

  if (last < input.length) {
    segments.push({ kind: "text", text: input.slice(last) });
  }

  return segments.length > 0 ? segments : [{ kind: "text", text: input }];
}
