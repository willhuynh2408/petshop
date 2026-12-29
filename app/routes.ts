import { index, route, type RouteConfig } from "@react-router/dev/routes";

const worlds = ["cho", "meo", "hamster"];

export default [
  index("routes/home.tsx"),
  ...worlds.flatMap((w) => [
    route(w, "routes/world.tsx", { id: `world-${w}` }),
    route(`${w}/:category`, "routes/category.tsx", { id: `category-${w}` }),
  ]),
  route("san-pham", "routes/products.tsx"),
  route("san-pham/:slug", "routes/product.tsx"),
  route("tim-kiem", "routes/search.tsx"),
  route("thuong-hieu", "routes/brands.tsx", { id: "brands" }),
  route("thuong-hieu/:slug", "routes/brands.tsx", { id: "brand" }),
  route("khuyen-mai", "routes/offers.tsx"),
  route("combo", "routes/combos.tsx"),
  route("gio-hang", "routes/cart.tsx"),
  route("thanh-toan", "routes/checkout.tsx"),
  route("dat-hang-thanh-cong", "routes/confirmed.tsx"),
  route("theo-doi-don-hang", "routes/track.tsx"),
  route("tai-khoan", "routes/account.tsx"),
  route("cam-nang", "routes/guides.tsx"),
  route("cam-nang/:slug", "routes/guide.tsx"),
  route("gioi-thieu", "routes/about.tsx"),
  route("lien-he", "routes/contact.tsx"),
  route("faq", "routes/faq.tsx"),
  route("chinh-sach/:slug", "routes/policy.tsx", { id: "policy" }),
  route("dieu-khoan", "routes/policy.tsx", { id: "terms" }),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
