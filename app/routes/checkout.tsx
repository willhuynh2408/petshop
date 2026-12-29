import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Field } from "../components/Form";
import { site } from "../config/site";
import { clearCart, useCart } from "../lib/cart";
import { pageMeta } from "../lib/meta";
import { isPhone, placeOrder, type Customer } from "../lib/orders";
import { useHydrated, vnd } from "../lib/util";

export const meta = () => pageMeta("Thanh toán", "Thông tin nhận hàng và đặt hàng.", "/thanh-toan");

type Errors = Partial<Record<keyof Customer, string>>;

const check = (c: Customer): Errors => ({
  ...(c.name.length < 2 && { name: "Nhập họ tên người nhận." }),
  ...(!isPhone(c.phone) && { phone: "Nhập số điện thoại 10 chữ số, bắt đầu bằng 0." }),
  ...(c.email && !/^\S+@\S+\.\S+$/.test(c.email) && { email: "Email cần có dạng ten@vidu.com." }),
  ...(c.address.length < 10 && { address: "Nhập đủ số nhà, đường, phường xã và tỉnh thành." }),
});

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const form = useRef<HTMLFormElement>(null);
  const { lines, total, hasProblem } = useCart();
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "failed" | "done">("idle");

  if (!hydrated || state === "done") return <div className="wrap page loading"><h1>Thanh toán</h1></div>;
  if (!lines.length) {
    return (
      <div className="wrap page">
        <h1>Thanh toán</h1>
        <div className="empty">
          <p>Chưa có sản phẩm nào để đặt.</p>
          <Link className="button" to="/san-pham" viewTransition>Chọn sản phẩm</Link>
        </div>
      </div>
    );
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const customer: Customer = { name: get("name"), phone: get("phone"), email: get("email"), address: get("address"), note: get("note") };
    const found = check(customer);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    let code: string;
    try {
      code = (await placeOrder(lines, customer, get("payment") || null)).code;
    } catch {
      setState("failed");
      return;
    }
    setState("done");
    clearCart();
    navigate("/dat-hang-thanh-cong", { replace: true, state: { code }, viewTransition: true });
  };

  return (
    <div className="wrap page wide">
      <h1>Thanh toán</h1>
      <form ref={form} className="checkout" onSubmit={submit} noValidate>
        <div className="checkout-fields">
          <h2>Thông tin nhận hàng</h2>
          <Field label="Họ tên" name="name" autoComplete="name" required error={errors.name} />
          <Field label="Số điện thoại" name="phone" type="tel" inputMode="tel" autoComplete="tel" required error={errors.phone} />
          <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
          <Field label="Địa chỉ nhận hàng" name="address" autoComplete="street-address" required error={errors.address} />
          <Field label="Ghi chú giao hàng" name="note" area />
          <h2>Phương thức thanh toán</h2>
          {site.paymentMethods.length ? (
            site.paymentMethods.map((m, i) => (
              <label className="pay" key={m.id}>
                <input type="radio" name="payment" value={m.id} defaultChecked={!i} />{m.label}{m.note && <small>{m.note}</small>}
              </label>
            ))
          ) : (
            <p>Cửa hàng chưa cấu hình phương thức thanh toán. Bạn chưa phải trả khoản nào ở bước này.</p>
          )}
        </div>
        <aside className="summary">
          <h2>Đơn hàng</h2>
          <ul>
            {lines.map((l) => (
              <li key={l.sku}><span>{l.product.name}<small>{l.variant.label}, số lượng {l.qty}</small></span><b>{vnd(l.subtotal)}</b></li>
            ))}
          </ul>
          <dl>
            <div><dt>Tiền hàng</dt><dd>{vnd(total)}</dd></div>
            <div><dt>Phí giao hàng</dt><dd>Cửa hàng báo sau</dd></div>
            <div className="total"><dt>Tổng, chưa gồm phí giao</dt><dd>{vnd(total)}</dd></div>
          </dl>
          {hasProblem && <p className="error" role="alert">Một số sản phẩm không còn đủ hàng. <Link to="/gio-hang">Sửa giỏ hàng</Link></p>}
          {state === "failed" && <p className="error" role="alert">Chưa thể hoàn tất đơn hàng. Vui lòng kiểm tra thông tin hoặc thử lại.</p>}
          <button className="button big" disabled={hasProblem || state === "sending"}>{state === "sending" ? "Đang đặt hàng…" : "Xác nhận đặt hàng"}</button>
          {site.isDemo && <p className="muted">Bản xem thử: đơn chỉ lưu trên trình duyệt này, cửa hàng không nhận được.</p>}
        </aside>
      </form>
    </div>
  );
}
