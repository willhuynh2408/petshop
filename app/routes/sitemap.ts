import type { LoaderFunctionArgs } from "react-router";
import { originOf } from "../.server/auth";
import { getShopData } from "../.server/catalog";
import { guides, policies } from "../data/content";
import { speciesOrder, worlds } from "../data/taxonomy";
import { activeCategories } from "../lib/product";

export async function loader({ request }: LoaderFunctionArgs) {
  const { products } = await getShopData();
  const origin = originOf(request);
  const paths = [
    "/", "/san-pham", "/combo", "/cam-nang", "/gioi-thieu", "/lien-he", "/faq",
    ...speciesOrder.flatMap((s) => [`/${worlds[s].slug}`, ...activeCategories(products, s).map((c) => `/${worlds[s].slug}/${c.slug}`)]),
    ...products.map((p) => `/san-pham/${p.slug}`), ...guides.map((g) => `/cam-nang/${g.slug}`), ...policies.map((p) => p.path),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
