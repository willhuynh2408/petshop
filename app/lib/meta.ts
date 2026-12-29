import type { MetaDescriptor } from "react-router";
import { shopFrom } from "./shop";

export interface Crumb {
  name: string;
  to?: string;
}

/** Tags for a page that search engines may list. */
export function pageMeta(matches: readonly unknown[], title: string, description: string, path: string, crumbs: Crumb[] = [], product?: object): MetaDescriptor[] {
  const { settings, origin } = shopFrom(matches);
  const full = `${title} | ${settings.name}`;
  const abs = (p: string) => origin + p;
  const tags: MetaDescriptor[] = [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: abs(path) },
    { tagName: "link", rel: "canonical", href: abs(path) },
  ];
  // Sample prices must not reach search engines.
  if (!settings.open) return [...tags, { name: "robots", content: "noindex" }];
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
  if (product) tags.push({ "script:ld+json": { "@context": "https://schema.org", "@type": "Product", ...product } });
  return tags;
}

/** Tags for private pages: accounts, orders, admin. */
export const privateMeta = (matches: readonly unknown[], title: string): MetaDescriptor[] => [
  { title: `${title} | ${shopFrom(matches).settings.name}` },
  { name: "robots", content: "noindex" },
];
