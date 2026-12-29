import { Form, Link, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { changePassword, requireUser } from "../.server/auth";
import { attempt, db, UserError } from "../.server/db";
import { ordersOf } from "../.server/orders";
import { Field, Select } from "../components/Form";
import { OrderRow } from "../components/OrderView";
import { ProductGrid } from "../components/Shop";
import { privateMeta } from "../lib/meta";
import { isPhone, phoneDigits } from "../lib/orders";
import { provinces, useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Tài khoản");

export async function loader(args: LoaderFunctionArgs) {
  const user = await requireUser(args);
  const [orders, addresses, [{ hasPassword }]] = await Promise.all([
    ordersOf(user.id),
    db.query<{ id: number; name: string; phone: string; province: string; address: string }>("select id, name, phone, province, address from addresses where user_id = $1 order by id desc", [user.id]),
    db.query<{ hasPassword: boolean }>('select password_hash is not null as "hasPassword" from users where id = $1', [user.id]),
  ]);
  return { user, orders, addresses, hasPassword };
}

export async function action(args: ActionFunctionArgs): Promise<{ done?: string; error?: string; intent: string }> {
  const user = await requireUser(args);
  const form = await args.request.formData();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const intent = get("intent");
  const result = await attempt(async () => {
    if (intent === "profile") {
      if (get("name").length < 2) throw new UserError("Nhập họ tên của bạn.");
      if (get("phone") && !isPhone(get("phone"))) throw new UserError("Nhập số điện thoại 10 chữ số, bắt đầu bằng 0.");
      await db.query("update users set name = $2, phone = $3 where id = $1", [user.id, get("name").slice(0, 100), phoneDigits(get("phone")) || null]);
      return { done: "Đã lưu thông tin." };
    }
    if (intent === "password") {
      await changePassword(user.id, String(form.get("current") ?? ""), String(form.get("password") ?? ""));
      return { done: "Đã đổi mật khẩu." };
    }
    if (intent === "address") {
      if (get("name").length < 2 || !isPhone(get("phone")) || !provinces.includes(get("province")) || get("address").length < 8) {
        throw new UserError("Nhập đủ họ tên, số điện thoại, tỉnh thành và địa chỉ.");
      }
      await db.query("insert into addresses (user_id, name, phone, province, address) values ($1, $2, $3, $4, $5)",
        [user.id, get("name").slice(0, 100), phoneDigits(get("phone")), get("province"), get("address").slice(0, 300)]);
      return { done: "Đã thêm địa chỉ." };
    }
    if (intent === "remove-address") {
      await db.query("delete from addresses where id = $1::int and user_id = $2", [Number(get("id")) || 0, user.id]);
      return { done: "Đã xóa địa chỉ." };
    }
    throw new UserError("Vui lòng tải lại trang rồi thử lại.");
  });
  return { ...result, intent };
}

export default function AccountPage() {
  const { user, orders, addresses, hasPassword } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const { products, wishlist } = useShop();
  const liked = products.filter((p) => wishlist.includes(p.id));
  const note = (...intents: string[]) => result && intents.includes(result.intent) && (
    <p role="status" className={result.error ? "error" : "good"}>{result.error ?? result.done}</p>
  );
  return (
    <div className="wrap page wide account">
      <div className="section-head">
        <div><h1>Chào {user.name}</h1><p>{user.email}</p></div>
        <div className="buy-row">
          {user.role === "admin" && <Link className="button" to="/quan-tri">Quản trị cửa hàng</Link>}
          <Form method="post" action="/dang-xuat"><button className="button quiet">Đăng xuất</button></Form>
        </div>
      </div>
      <section><h2>Đơn hàng</h2>
        {orders.length ? <ul className="order-list">{orders.map((o) => <OrderRow key={o.code} order={o} />)}</ul>
          : <div className="empty"><p>Bạn chưa có đơn nào. Đơn đặt khi chưa đăng nhập có thể <Link to="/theo-doi-don-hang">tra cứu bằng mã đơn</Link>.</p><Link className="button" to="/san-pham" viewTransition>Xem sản phẩm</Link></div>}
      </section>
      {liked.length > 0 && <section><h2>Yêu thích</h2><ProductGrid products={liked} /></section>}
      <div className="account-forms">
        <section><h2>Địa chỉ</h2>
          <ul className="address-list">{addresses.map((a) => (
            <li key={a.id}><p>{a.name}, {a.phone}<br />{a.address}, {a.province}</p>
              <Form method="post"><input type="hidden" name="intent" value="remove-address" /><input type="hidden" name="id" value={a.id} /><button className="text-button" aria-label={`Xóa địa chỉ ${a.address}`}>Xóa</button></Form></li>
          ))}</ul>
          <details className="adder"><summary>Thêm địa chỉ</summary>
            <Form method="post" className="stack" key={addresses.length}>
              <input type="hidden" name="intent" value="address" />
              <Field label="Họ tên người nhận" name="name" required defaultValue={user.name} />
              <Field label="Số điện thoại" name="phone" type="tel" required defaultValue={user.phone ?? ""} />
              <Select label="Tỉnh, thành phố" name="province" required defaultValue=""><option value="">Chọn tỉnh, thành phố</option>{provinces.map((p) => <option key={p}>{p}</option>)}</Select>
              <Field label="Số nhà, đường, phường xã" name="address" required />
              <button className="button">Thêm địa chỉ</button>
            </Form>
          </details>
          {note("address", "remove-address")}
        </section>
        <section><h2>Thông tin</h2>
          <Form method="post" className="stack">
            <input type="hidden" name="intent" value="profile" />
            <Field label="Họ tên" name="name" required defaultValue={user.name} autoComplete="name" />
            <Field label="Số điện thoại" name="phone" type="tel" defaultValue={user.phone ?? ""} autoComplete="tel" />
            {note("profile")}<button className="button">Lưu thông tin</button>
          </Form>
        </section>
        <section><h2>Mật khẩu</h2>
          <Form method="post" className="stack">
            <input type="hidden" name="intent" value="password" />
            {hasPassword && <Field label="Mật khẩu hiện tại" name="current" type="password" required autoComplete="current-password" />}
            <Field label="Mật khẩu mới" name="password" type="password" required minLength={8} autoComplete="new-password" hint="Ít nhất 8 ký tự." />
            {note("password")}<button className="button">{hasPassword ? "Đổi mật khẩu" : "Đặt mật khẩu"}</button>
          </Form>
        </section>
      </div>
    </div>
  );
}
