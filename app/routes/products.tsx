import { Crumbs, Listing } from "../components/Shop";
import { products } from "../data/products";
import { speciesOrder } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";

export const meta = () =>
  pageMeta("Tất cả sản phẩm", "Toàn bộ thức ăn, vật dụng vệ sinh, đồ chơi và phụ kiện cho chó, mèo và hamster.", "/san-pham", [{ name: "Sản phẩm" }]);

/** Alternates species so the first screen shows all three. */
const groups = speciesOrder.map((s) => products.filter((p) => p.species === s));
const longest = Math.max(...groups.map((g) => g.length));
const mixed = Array.from({ length: longest }, (_, i) => groups.flatMap((g) => g[i] ?? [])).flat();

export default function ProductsPage() {
  return (
    <div className="wrap page wide">
      <Crumbs items={[{ name: "Sản phẩm" }]} />
      <h1>Tất cả sản phẩm</h1>
      <Listing products={mixed} askSpecies />
    </div>
  );
}
