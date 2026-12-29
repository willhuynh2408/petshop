import { Link, useLoaderData, useRouteLoaderData } from "react-router";
import { lastWeek, type Todo } from "../../.server/admin";
import { expireUnpaid } from "../../.server/orders";
import { Head } from "../../components/Admin";
import { missingToOpen, useShop } from "../../lib/shop";
import { vnd } from "../../lib/util";

export async function loader() {
  await expireUnpaid();
  return { week: await lastWeek() };
}

export default function Dashboard() {
  const { week } = useLoaderData<typeof loader>();
  const n = useRouteLoaderData("routes/admin/layout") as Todo;
  const { settings } = useShop();
  const missing = missingToOpen(settings);
  const jobs = ([
    [n.owed, "đơn cần hoàn tiền", "/quan-tri/don-hang?tien=owed"],
    [n.unmatched, "khoản tiền chưa khớp đơn nào", "/quan-tri/thanh-toan?loc=chua-khop"],
    [n.toPack, "đơn đã xác nhận, cần chuẩn bị hàng", "/quan-tri/don-hang?tinh-trang=confirmed"],
    [n.toShip, "đơn đang chuẩn bị, cần giao cho đơn vị vận chuyển", "/quan-tri/don-hang?tinh-trang=packing"],
    [n.pending, "đơn chờ thanh toán hoặc xác nhận", "/quan-tri/don-hang?tinh-trang=pending"],
    [n.shipping, "đơn đang trên đường giao", "/quan-tri/don-hang?tinh-trang=shipping"],
    [n.codDue, "đơn đã giao nhưng chưa ghi nhận tiền", "/quan-tri/don-hang?tinh-trang=delivered&tien=unpaid"],
    [n.returning, "đơn đang đổi trả", "/quan-tri/don-hang?tinh-trang=returning"],
    [n.messages, "tin nhắn chưa trả lời", "/quan-tri/tin-nhan"],
    [n.lowStock, "loại hàng sắp hết (còn 3 trở xuống)", "/quan-tri/san-pham?loc=sap-het"],
  ] as [number, string, string][]).filter(([count]) => count > 0);
  return (
    <>
      <Head title="Việc cần làm" />
      {!settings.open && (
        <section className="alert start">
          <div>
            <h2>Cửa hàng chưa mở bán</h2>
            <p>{missing.length ? "Trước khi mở, hãy điền:" : "Đã đủ thông tin. Bạn có thể mở bán trong phần cài đặt."}</p>
            {missing.length > 0 && <ul>{missing.map((m) => <li key={m}>{m}</li>)}</ul>}
          </div>
          <Link className="button" to="/quan-tri/cai-dat">Mở cài đặt</Link>
        </section>
      )}
      {jobs.length ? <ul className="jobs">{jobs.map(([count, label, to]) => <li key={to}><Link to={to}><b>{count}</b>{label}</Link></li>)}</ul>
        : <p>Không còn việc nào đang chờ.</p>}
      <h2>7 ngày gần đây</h2>
      <div className="table"><table>
        <thead><tr><th>Ngày</th><th className="num">Đơn mới</th><th className="num">Tiền đã nhận</th></tr></thead>
        <tbody>{week.map((d) => <tr key={d.day}><td>{d.day.split("-").reverse().join("/")}</td><td className="num">{d.orders}</td><td className="num">{vnd(d.received)}</td></tr>)}</tbody>
        <tfoot><tr><th>Tổng</th><td className="num">{week.reduce((s, d) => s + d.orders, 0)}</td><td className="num">{vnd(week.reduce((s, d) => s + d.received, 0))}</td></tr></tfoot>
      </table></div>
      <p className="muted">Tiền đã nhận đã trừ các khoản hoàn. Không tính đơn thử và đơn đã hủy.</p>
    </>
  );
}
