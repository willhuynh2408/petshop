import type { MetaArgs } from "react-router";
import { Crumbs, Listing } from "../components/Shop";
import { speciesOrder } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";
import { useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Tất cả sản phẩm", "Toàn bộ thức ăn, vật dụng vệ sinh, đồ chơi và phụ kiện cho chó, mèo và hamster.", "/san-pham", [{ name: "Sản phẩm" }]);


export default function ProductsPage() {
  const { products } = useShop();
  // Alternates species so the first screen shows all three.
  const groups = speciesOrder.map((s) => products.filter((p) => p.species === s));
  const longest = Math.max(...groups.map((g) => g.length));
  const mixed = Array.from({ length: longest }, (_, i) => groups.flatMap((g) => g[i] ?? [])).flat();
  return (
    <div className="wrap page wide">
      <Crumbs items={[{ name: "Sản phẩm" }]} />
      <h1>Tất cả sản phẩm</h1>
      <Listing products={mixed} askSpecies />
    </div>
  );
}
