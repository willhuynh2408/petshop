import { Link } from "react-router";
import { Crumbs, Listing } from "../components/Shop";
import { offers } from "../data/products";
import { pageMeta } from "../lib/meta";

export const meta = () => pageMeta("Ưu đãi", "Các ưu đãi đang áp dụng tại cửa hàng.", "/khuyen-mai", [{ name: "Ưu đãi" }]);

export default function OffersPage() {
  return (
    <div className="wrap page wide">
      <Crumbs items={[{ name: "Ưu đãi" }]} />
      <h1>Ưu đãi đang áp dụng</h1>
      <Listing
        products={offers}
        askSpecies
        empty={
          <div className="empty">
            <p>Hiện chưa có ưu đãi nào. Bạn có thể xem các bộ đồ dùng được chọn sẵn theo nhu cầu.</p>
            <Link className="button" to="/combo" viewTransition>Xem combo</Link>
          </div>
        }
      />
    </div>
  );
}
