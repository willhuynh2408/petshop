import { Link, useLocation } from "react-router";
import { OrderView } from "../components/OrderView";
import { Pet } from "../components/Pets";
import { site } from "../config/site";
import { speciesOrder } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";
import { useOrders } from "../lib/orders";
import { useHydrated } from "../lib/util";

export const meta = () => pageMeta("Xác nhận đơn hàng", "Xác nhận đơn hàng của bạn.", "/dat-hang-thanh-cong");

export default function ConfirmedPage() {
  const hydrated = useHydrated();
  const code = (useLocation().state as { code?: string } | null)?.code;
  const order = useOrders().find((o) => o.code === code);
  if (!hydrated) return <div className="wrap page loading"><h1>Đơn hàng</h1></div>;
  if (!order) {
    return (
      <div className="wrap page">
        <h1>Không có đơn nào vừa đặt</h1>
        <p>Nếu bạn đã đặt hàng, hãy tra cứu bằng mã đơn và số điện thoại.</p>
        <Link className="button" to="/theo-doi-don-hang" viewTransition>Tra cứu đơn</Link>
      </div>
    );
  }
  return (
    <div className="wrap page">
      <div className="thanks" aria-hidden="true">{speciesOrder.map((s) => <Pet key={s} species={s} />)}</div>
      <h1>Cảm ơn bạn đã đặt hàng!</h1>
      <p>
        Mã đơn hàng của bạn là <strong className="code">{order.code}</strong>. Bạn có thể{" "}
        <Link to="/theo-doi-don-hang" viewTransition>theo dõi tình trạng đơn tại đây</Link>.
      </p>
      {site.isDemo && <p className="alert">Đây là đơn thử. Đơn chỉ lưu trên trình duyệt này và cửa hàng không nhận được.</p>}
      <OrderView order={order} />
      <Link className="button" to="/san-pham" viewTransition>Tiếp tục mua sắm</Link>
    </div>
  );
}
