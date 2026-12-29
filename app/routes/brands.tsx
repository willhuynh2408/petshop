import { Link, useParams } from "react-router";
import { Crumbs, Listing } from "../components/Shop";
import { brands, products } from "../data/products";
import { pageMeta } from "../lib/meta";
import { plain } from "../lib/util";
import NotFound from "./not-found";

export const meta = () =>
  pageMeta("Thương hiệu", "Tìm sản phẩm theo nhãn hiệu bạn quan tâm.", "/thuong-hieu", [{ name: "Thương hiệu" }]);

const slugOf = (b: string) => plain(b).replace(/[^a-z0-9]+/g, "-");

export default function BrandsPage() {
  const { slug } = useParams();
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
