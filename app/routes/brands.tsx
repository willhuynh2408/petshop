import { data, Link, useParams, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { getShopData } from "../.server/catalog";
import { Crumbs, Listing } from "../components/Shop";
import { pageMeta } from "../lib/meta";
import { brandsOf } from "../lib/product";
import { useShop } from "../lib/shop";
import { plain } from "../lib/util";
import NotFound from "./not-found";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Thương hiệu", "Tìm sản phẩm theo nhãn hiệu bạn quan tâm.", "/thuong-hieu", [{ name: "Thương hiệu" }]);

const slugOf = (b: string) => plain(b).replace(/[^a-z0-9]+/g, "-");

/** Unknown addresses answer with a real 404. */
export async function loader({ params }: LoaderFunctionArgs) {
  if (params.slug && !brandsOf((await getShopData()).products).some((b) => slugOf(b) === params.slug)) throw data(null, 404);
  return null;
}

export default function BrandsPage() {
  const { slug } = useParams();
  const { products } = useShop();
  const brands = brandsOf(products);
  const brand = brands.find((b) => slugOf(b) === slug);
  if (slug && !brand) return <NotFound />;
  if (brand) {
    return (
      <div className="wrap page wide">
        <Crumbs items={[{ name: "Thương hiệu", to: "/thuong-hieu" }, { name: brand }]} />
        <h1>{brand}</h1>
        <Listing products={products.filter((p) => p.brand === brand)} askSpecies />
      </div>
    );
  }
  return (
    <div className="wrap page">
      <Crumbs items={[{ name: "Thương hiệu" }]} />
      <h1>Thương hiệu</h1>
      <p>Tìm sản phẩm theo nhãn hiệu bạn quan tâm.</p>
      {brands.length ? (
        <ul className="siblings">
          {brands.map((b) => <li key={b}><Link to={`/thuong-hieu/${slugOf(b)}`} viewTransition>{b}</Link></li>)}
        </ul>
      ) : (
        <div className="empty">
          <p>Danh sách nhãn hiệu đang được cập nhật. Trong lúc chờ, bạn có thể tìm theo loại sản phẩm.</p>
          <Link className="button" to="/san-pham" viewTransition>Xem tất cả sản phẩm</Link>
        </div>
      )}
    </div>
  );
}
