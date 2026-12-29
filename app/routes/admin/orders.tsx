import { Form, Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { expireUnpaid, PAGE_SIZE, searchOrders } from "../../.server/orders";
import { Head, PaidTag, StatusTag } from "../../components/Admin";
import { paymentStatuses, statuses } from "../../lib/orders";
import { vnd, when } from "../../lib/util";

export async function loader({ request }: LoaderFunctionArgs) {
  await expireUnpaid();
  const p = new URL(request.url).searchParams;
  const f = { status: p.get("tinh-trang") ?? "", payment: p.get("tien") ?? "", q: (p.get("q") ?? "").trim(), page: Math.max(1, Math.floor(Number(p.get("trang"))) || 1) };
  const { rows, count } = await searchOrders(f);
  return { f, rows, pages: Math.ceil(count / PAGE_SIZE) };
}

export default function OrdersPage() {
  const { f, rows, pages } = useLoaderData<typeof loader>();
  const at = (page: number) => `?${new URLSearchParams({ "tinh-trang": f.status, tien: f.payment, q: f.q, trang: String(page) })}`;
  return (
    <>
      <Head title="Đơn hàng" />
      <Form className="bar" key={`${f.status}|${f.payment}|${f.q}`} onChange={(e) => e.target instanceof HTMLSelectElement && e.currentTarget.requestSubmit()}>
        <label>Tìm<input type="search" name="q" defaultValue={f.q} placeholder="Mã đơn, tên, số điện thoại" /></label>
        <label>Tình trạng<select name="tinh-trang" defaultValue={f.status}><option value="">Tất cả</option>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Thanh toán<select name="tien" defaultValue={f.payment}><option value="">Tất cả</option>{Object.entries(paymentStatuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}<option value="owed">Cần hoàn tiền</option></select></label>
        <button className="button quiet">Tìm</button>
      </Form>
      {!rows.length ? <p>Không có đơn nào khớp.</p> : (
        <div className="table"><table>
          <thead><tr><th>Mã đơn</th><th>Khách</th><th>Tình trạng</th><th>Thanh toán</th><th className="num">Tổng tiền</th></tr></thead>
          <tbody>{rows.map((o) => (
            <tr key={o.code}>
              <td><Link to={`/quan-tri/don-hang/${o.code}`}><b>{o.code}</b></Link>{o.isTest && <span className="tag">Đơn thử</span>}<small>{when(o.createdAt)}</small></td>
              <td>{o.name}<small>{o.phone}</small></td>
              <td><StatusTag status={o.status} /></td>
              <td><PaidTag status={o.paymentStatus} /><small>{o.paymentMethod === "bank" ? "Chuyển khoản" : "Khi nhận hàng"}</small></td>
              <td className="num">{vnd(o.total)}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {pages > 1 && <nav className="pages" aria-label="Trang">{f.page > 1 && <Link to={at(f.page - 1)}>Trang trước</Link>}<span>Trang {f.page} trên {pages}</span>{f.page < pages && <Link to={at(f.page + 1)}>Trang sau</Link>}</nav>}
    </>
  );
}
