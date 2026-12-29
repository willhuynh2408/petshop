import { Link, useNavigate } from "react-router";
import { OrderView } from "../components/OrderView";
import { notify } from "../components/Shell";
import { addToCart } from "../lib/cart";
import { pageMeta } from "../lib/meta";
import { useOrders, type Order } from "../lib/orders";
import { useHydrated } from "../lib/util";

export const meta = () => pageMeta("Tài khoản", "Đơn hàng đã đặt trên thiết bị này.", "/tai-khoan");

export default function AccountPage() {
  const hydrated = useHydrated();
  const orders = useOrders();
  const navigate = useNavigate();
  const again = (o: Order) => {
    const wanted = o.lines.reduce((n, l) => n + l.qty, 0);
    const added = o.lines.reduce((n, l) => n + addToCart(l.sku, l.qty), 0);
    notify(added === wanted ? "Đã thêm lại các món của đơn này vào giỏ." : `Đã thêm ${added} trên ${wanted} sản phẩm. Số còn lại không đủ hàng.`);
    if (added) navigate("/gio-hang", { viewTransition: true });
  };
  return (
    <div className="wrap page">
      <h1>Đơn hàng của bạn</h1>
      <p>Cửa hàng chưa có đăng nhập. Trang này hiện các đơn đã đặt trên trình duyệt bạn đang dùng.</p>
      {hydrated && orders.map((o) => (
        <section key={o.code} className="account-order">
          <h2>{o.code}</h2>
          <p className="muted">Đặt ngày {new Date(o.createdAt).toLocaleDateString("vi-VN")}</p>
          <OrderView order={o} />
          <button className="button quiet" onClick={() => again(o)}>Mua lại đơn này</button>
        </section>
      ))}
      {hydrated && !orders.length && (
        <div className="empty">
          <p>Chưa có đơn nào trên trình duyệt này.</p>
          <Link className="button" to="/san-pham" viewTransition>Xem sản phẩm</Link>
        </div>
      )}
    </div>
  );
}
