import { buildBreadcrumbJsonLd, cleanJsonLd, type BreadcrumbEntry } from "@/lib/seo";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(cleanJsonLd(data)),
      }}
    />
  );
}

export function BreadcrumbJsonLd({
  path,
  items,
}: {
  path: string;
  items: BreadcrumbEntry[];
}) {
  return <JsonLd data={buildBreadcrumbJsonLd(path, items)} />;
}
