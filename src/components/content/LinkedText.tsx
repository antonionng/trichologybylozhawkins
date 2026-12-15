import Link from "next/link";
import { linkifyText } from "@/lib/linkifyText";

export function LinkedText({ text }: { text: string }) {
  const segments = linkifyText(text);
  return (
    <>
      {segments.map((segment, index) =>
        segment.kind === "link" ? (
          <Link
            key={`${segment.href}-${index}`}
            href={segment.href}
            className="font-medium text-brand-salmon underline decoration-brand-salmon/40 underline-offset-2"
          >
            {segment.text}
          </Link>
        ) : (
          <span key={`text-${index}`}>{segment.text}</span>
        ),
      )}
    </>
  );
}
