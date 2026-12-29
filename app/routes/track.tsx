import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Field } from "../components/Form";
import { OrderView } from "../components/OrderView";
import { pageMeta } from "../lib/meta";
import { findOrder, type Order } from "../lib/orders";

export const meta = () =>
  pageMeta("Tra cứu đơn hàng", "Theo dõi tình trạng đơn bằng mã đơn và số điện thoại.", "/theo-doi-don-hang", [{ name: "Tra cứu đơn" }]);

export default function TrackPage() {
  const [order, setOrder] = useState<Order | null | undefined>();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setOrder(await findOrder(String(d.get("code")), String(d.get("phone"))));
  };
  return (
    <div className="wrap page">
      <h1>Tra cứu đơn hàng</h1>
      <p>Nhập mã đơn và số điện thoại bạn đã dùng khi đặt hàng.</p>
      <form className="stack" onSubmit={submit}>
        <Field label="Mã đơn hàng" name="code" required autoComplete="off" />
        <Field label="Số điện thoại" name="phone" type="tel" required autoComplete="tel" />
        <button className="button big">Tra cứu</button>
      </form>
      <div role="status">
        {order === null && (
          <p className="alert">
            Không tìm thấy đơn khớp với mã và số điện thoại này. Kiểm tra lại hoặc <Link to="/lien-he">liên hệ cửa hàng</Link>.
          </p>
        )}
        {order && <><h2>Đơn {order.code}</h2><OrderView order={order} /></>}
      </div>
    </div>
  );
}
