import type { Config } from "@react-router/dev/config";
import { guides, policies } from "./app/data/content";
import { activeCategories, products } from "./app/data/products";
import { speciesOrder, worlds } from "./app/data/taxonomy";

export default {
  // Static hosting. Every known page is prerendered, the rest use __spa-fallback.html.
  ssr: false,
  prerender: [
    "/", "/san-pham", "/tim-kiem", "/thuong-hieu", "/khuyen-mai", "/combo", "/gio-hang", "/thanh-toan",
    "/dat-hang-thanh-cong", "/theo-doi-don-hang", "/tai-khoan", "/cam-nang", "/gioi-thieu", "/lien-he", "/faq",
    ...speciesOrder.flatMap((s) => [`/${worlds[s].slug}`, ...activeCategories(s).map((c) => `/${worlds[s].slug}/${c.slug}`)]),
    ...products.map((p) => `/san-pham/${p.slug}`),
    ...guides.map((g) => `/cam-nang/${g.slug}`),
    ...policies.map((p) => p.path),
  ],
} satisfies Config;
