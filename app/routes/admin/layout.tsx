import { Form, Link, NavLink, Outlet, useLoaderData, type MetaArgs, type MiddlewareFunction } from "react-router";
import { todo } from "../../.server/admin";
import { requireAdmin } from "../../.server/auth";
import { privateMeta } from "../../lib/meta";
import { useShop } from "../../lib/shop";
import "../../styles/admin.css";

/** Guards every page and form below /quan-tri. */
export const middleware: MiddlewareFunction<Response>[] = [
  async (args, next) => {
    await requireAdmin(args);
    return next();
  },
];

export const loader = () => todo();
export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Quản trị");

export default function AdminLayout() {
  const n = useLoaderData<typeof loader>();
  const { settings, user } = useShop();
  const links: [string, string, number?][] = [
    ["/quan-tri", "Việc cần làm"], ["/quan-tri/don-hang", "Đơn hàng", n.pending + n.toPack + n.toShip],
    ["/quan-tri/thanh-toan", "Thanh toán", n.unmatched], ["/quan-tri/san-pham", "Sản phẩm"], ["/quan-tri/uu-dai", "Mã ưu đãi"],
    ["/quan-tri/danh-gia", "Đánh giá"], ["/quan-tri/khach-hang", "Khách hàng"], ["/quan-tri/tin-nhan", "Tin nhắn", n.messages], ["/quan-tri/cai-dat", "Cài đặt"],
  ];
  return (
    <div className="admin">
      <a className="skip" href="#noi-dung">Bỏ qua menu</a>
      <nav className="admin-nav" aria-label="Quản trị">
        <p><Link to="/">{settings.name}</Link><small>{settings.open ? "Đang mở bán" : "Chưa mở bán"}</small></p>
        <ul>{links.map(([to, label, count]) => (
          <li key={to}><NavLink to={to} end={to === "/quan-tri"} prefetch="intent">{label}{!!count && <b>{count}</b>}</NavLink></li>
        ))}</ul>
        <Form method="post" action="/dang-xuat"><small>{user?.name}</small><button className="text-button">Đăng xuất</button></Form>
      </nav>
      <main id="noi-dung" className="admin-main"><Outlet /></main>
    </div>
  );
}
