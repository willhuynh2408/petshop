import type { LoaderFunctionArgs } from "react-router";
import { originOf } from "../.server/auth";
import { getShopData } from "../.server/catalog";

export async function loader({ request }: LoaderFunctionArgs) {
  const { settings } = await getShopData();
  const rules = settings.open
    ? ["Disallow: /quan-tri", "Disallow: /tai-khoan", "Disallow: /thanh-toan", "Disallow: /don-hang", `Sitemap: ${originOf(request)}/sitemap.xml`]
    : ["Disallow: /"];
  return new Response(["User-agent: *", ...rules, ""].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
