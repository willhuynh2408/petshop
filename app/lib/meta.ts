import type { MetaDescriptor } from "react-router";
import { site } from "../config/site";

export interface Crumb {
  name: string;
  to?: string;
}

export function pageMeta(title: string, description: string, path: string, crumbs: Crumb[] = []): MetaDescriptor[] {
  const full = title.includes(site.name) ? title : `${title} | ${site.name}`;
  const tags: MetaDescriptor[] = [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
  ];
  // Sample prices must not reach search engines.
  if (site.isDemo) tags.push({ name: "robots", content: "noindex" });
  // Structured data needs absolute URLs, so it waits for the real domain.
  if (site.url) {
    const abs = (p: string) => new URL(p, site.url!).href;
    tags.push({ tagName: "link", rel: "canonical", href: abs(path) });
    if (crumbs.length) {
      tags.push({
        "script:ld+json": {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [{ name: "Trang chủ", to: "/" }, ...crumbs].map((c, i) => ({
            "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.to ?? path),
          })),
        },
      });
    }
  }
  return tags;
}