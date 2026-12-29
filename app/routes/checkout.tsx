import { useEffect, useState } from "react";
import { Form, Link, redirect, useActionData, useFetcher, useLoaderData, useNavigation, type ActionFunctionArgs, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { getUser, originOf } from "../.server/auth";
import { attempt, clientIp, db, limit } from "../.server/db";
import { checkCustomer, placeOrder, voucherDiscount, type OrderInput } from "../.server/orders";
import { Field, Select } from "../components/Form";
import { useCart } from "../lib/cart";
import { privateMeta } from "../lib/meta";
import { methods } from "../lib/orders";
import { provinces, shippingFee, useShop } from "../lib/shop";
import { useHydrated, vnd } from "../lib/util";

export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Thanh toán");

interface Address { id: number; name: string; phone: string; province: string; address: string }

export async function loader(args: LoaderFunctionArgs) {
  const user = await getUser(args);
  const addresses = user ? await db.query<Address>("select id, name, phone, province, address from addresses where user_id = $1 order by id desc", [user.id]) : [];
  return { addresses, requestId: crypto.randomUUID() };
}

export async function action(args: ActionFunctionArgs): Promise<Response | { discount?: number; code?: string; error?: string; fields?: Record<string, string> }> {
  const form = await args.request.formData();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  if (get("intent") === "voucher") {
    return attempt(async () => {
      await limit(`voucher:${clientIp(args.request)}`, 30, 600);
      const code = get("code").toUpperCase();
      return { code, discount: await voucherDiscount(db, code, Number(get("subtotal")) || 0) };
    });
  }
  let lines: OrderInput["lines"] = [];
  try {
    lines = JSON.parse(get("lines")).map((l: Record<string, unknown>) => ({ sku: String(l.sku), qty: Number(l.qty), price: Number(l.price) }));
  } catch { /* handled as an empty cart */ }
  const input: OrderInput = {
    requestId: get("requestId"), lines, name: get("name"), phone: get("phone"), email: get("email").toLowerCase(),
    province: get("province"), address: get("address"), note: get("note"), method: get("method"), voucher: get("voucher"),
  };
  const fields = checkCustomer(input);
  if (Object.keys(fields).length) return { fields };
  const user = await getUser(args);
  return attempt(async () => {
    await limit(`order:${clientIp(args.request)}`, 20, 3600);
    const path = await placeOrder(input, user, originOf(args.request));
    if (user && form.get("save")) {
      await db.query(
        `insert into addresses (user_id, name, phone, province, address) select $1, $2, $3, $4, $5
         where not exists (select 1 from addresses where user_id = $1 and province = $4 and address = $5)`,
        [user.id, input.name, input.phone, input.province, input.address]);
    }
    return redirect(path);
  });
}

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const { addresses, requestId } = useLoaderData<typeof loader>();
  const { settings, user } = useShop();
  const result = useActionData<typeof action>();
  const busy = useNavigation().formMethod === "POST";
  const voucher = useFetcher<typeof action>();
  const { lines, total, hasProblem } = useCart();
  const [picked, setPicked] = useState<Address | null>(addresses[0] ?? null);
  const [province, setProvince] = useState(picked?.province ?? "");

  // A field stops being marked as soon as the customer changes it.
  const [changed, setChanged] = useState<string[]>([]);
  useEffect(() => setChanged([]), [result]);

  const mayOrder = settings.open || user?.role === "admin";
  if (!hydrated) return <div className="wrap page loading"><h1>Thanh toán</h1></div>;
  if (!lines.length && !busy) {
    return (
      <div className="wrap page">
        <h1>Thanh toán</h1>
        <div className="empty"><p>Chưa có sản phẩm nào để đặt.</p><Link className="button" to="/san-pham" viewTransition>Chọn sản phẩm</Link></div>
      </div>
    );
  }
  if (!mayOrder) {
    return (
      <div className="wrap page">
        <h1>Thanh toán</h1>
        <div className="empty"><p>Cửa hàng chưa mở bán nên chưa nhận đơn. Giỏ hàng của bạn vẫn được giữ trên thiết bị này.</p><Link className="button" to="/san-pham" viewTransition>Tiếp tục xem sản phẩm</Link></div>
      </div>
    );
  }

  const applied = voucher.data && "discount" in voucher.data && voucher.data.code ? { code: voucher.data.code, discount: Math.min(voucher.data.discount ?? 0, total) } : null;
  const fee = province ? shippingFee(settings, province, total) : null;
  const due = total - (applied?.discount ?? 0) + (fee ?? 0);
  const errors = Object.fromEntries(Object.entries((result && "fields" in result && result.fields) || {}).filter(([k]) => !changed.includes(k)));
  const failed = result && "error" in result ? result.error : null;
  const priceChanged = lines.some((l) => l.priceChanged);

  return (
    <div className="wrap page wide">
      <h1>Thanh toán</h1>
      {!settings.open && <p className="alert">Cửa hàng chưa mở. Chỉ quản trị viên đặt được đơn thử, đơn thử không tính vào doanh thu.</p>}
      {!user && <p>Đã có tài khoản? <Link to="/dang-nhap?tiep=/thanh-toan">Đăng nhập</Link> để dùng địa chỉ đã lưu. Bạn vẫn có thể đặt hàng mà không cần tài khoản.</p>}
      <div className="checkout">
        <Form id="checkout" method="post" className="checkout-fields" noValidate
          onChange={(e) => { const { name } = e.target as unknown as HTMLInputElement; setChanged((c) => (c.includes(name) ? c : [...c, name])); }}>
          <input type="hidden" name="requestId" value={requestId} />
          <input type="hidden" name="lines" value={JSON.stringify(lines.map((l) => ({ sku: l.sku, qty: l.qty, price: l.variant.price })))} />
          <input type="hidden" name="voucher" value={applied?.code ?? ""} />
          <h2>Thông tin nhận hàng</h2>
          {addresses.length > 0 && (
            <fieldset className="choices"><legend>Địa chỉ đã lưu</legend>
              {addresses.map((a) => (
                <label key={a.id}><input type="radio" name="saved" checked={picked?.id === a.id} onChange={() => { setPicked(a); setProvince(a.province); }} /><span>{a.name}, {a.phone}<small>{a.address}, {a.province}</small></span></label>
              ))}
              <label><input type="radio" name="saved" checked={!picked} onChange={() => { setPicked(null); setProvince(""); }} /><span>Địa chỉ khác</span></label>
            </fieldset>
          )}
          <div className="stack" key={picked?.id ?? "new"}>
            <Field label="Họ tên" name="name" autoComplete="name" required defaultValue={picked?.name ?? user?.name} error={errors.name} />
            <Field label="Số điện thoại" name="phone" type="tel" inputMode="tel" autoComplete="tel" required defaultValue={picked?.phone ?? user?.phone ?? ""} error={errors.phone} />
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={user?.email} error={errors.email} />
            <Select label="Tỉnh, thành phố" name="province" required value={province} onChange={(e) => setProvince(e.target.value)} error={errors.province}>
              <option value="">Chọn tỉnh, thành phố</option>
              {provinces.map((p) => <option key={p}>{p}</option>)}
            </Select>
            <Field label="Số nhà, đường, phường xã" name="address" autoComplete="street-address" required defaultValue={picked?.address} error={errors.address} />
          </div>
          <Field label="Ghi chú giao hàng" name="note" area />
          {user && !picked && <label className="check"><input type="checkbox" name="save" defaultChecked />Lưu địa chỉ này cho lần sau</label>}
          <h2>Phương thức thanh toán</h2>
          <fieldset className="choices"><legend className="sr-only">Phương thức thanh toán</legend>
            <label><input type="radio" name="method" value="bank" defaultChecked /><span>{methods.bank}<small>Quét mã QR hoặc chuyển khoản đến {settings.bankName} sau khi đặt hàng</small></span></label>
            {settings.cod && <label><input type="radio" name="method" value="cod" /><span>{methods.cod}<small>Trả tiền mặt cho người giao hàng</small></span></label>}
          </fieldset>
        </Form>
        <aside className="summary">
          <h2>Đơn hàng</h2>
          <ul>
            {lines.map((l) => (
              <li key={l.sku}><span>{l.product.name}<small>{l.variant.label}, số lượng {l.qty}</small></span><b>{vnd(l.subtotal)}</b></li>
            ))}
          </ul>
          <voucher.Form method="post" className="voucher">
            <input type="hidden" name="intent" value="voucher" /><input type="hidden" name="subtotal" value={total} />
            <label htmlFor="voucher">Mã ưu đãi</label>
            <div><input id="voucher" name="code" autoComplete="off" required /><button className="button quiet" disabled={voucher.state !== "idle"}>Áp dụng</button></div>
            <p role="status" className={applied ? undefined : "error"}>{applied ? `Đã áp dụng ${applied.code}.` : voucher.data && "error" in voucher.data ? voucher.data.error : ""}</p>
          </voucher.Form>
          <dl>
            <div><dt>Tiền hàng</dt><dd>{vnd(total)}</dd></div>
            {applied && <div><dt>Giảm giá</dt><dd>−{vnd(applied.discount)}</dd></div>}
            <div><dt>Phí giao hàng</dt><dd>{fee === null ? (province ? "Chưa cài đặt" : "Chọn tỉnh, thành phố") : fee === 0 ? "Miễn phí" : vnd(fee)}</dd></div>
            <div className="total"><dt>Tổng thanh toán</dt><dd>{vnd(due)}</dd></div>
          </dl>
          {(hasProblem || priceChanged) && <p className="error" role="alert">{hasProblem ? "Một số sản phẩm không còn đủ hàng." : "Giá một số sản phẩm đã thay đổi."} <Link to="/gio-hang">Xem lại giỏ hàng</Link></p>}
          {failed && <p className="error" role="alert">Chưa thể hoàn tất đơn hàng. {failed}</p>}
          {Object.keys(errors).length > 0 && <p className="error" role="alert">Vui lòng kiểm tra lại các ô được đánh dấu.</p>}
          <button form="checkout" className="button big" disabled={hasProblem || priceChanged || busy}>{busy ? "Đang đặt hàng…" : "Xác nhận đặt hàng"}</button>
          <p className="muted">Khi đặt hàng, bạn đồng ý với <Link to="/dieu-khoan">điều khoản mua hàng</Link> và <Link to="/chinh-sach/bao-mat">chính sách bảo mật</Link>.</p>
        </aside>
      </div>
    </div>
  );
}
