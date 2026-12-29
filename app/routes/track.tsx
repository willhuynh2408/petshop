import { Form, Link, redirect, useActionData, useNavigation, type ActionFunctionArgs, type MetaArgs } from "react-router";
import { attempt, clientIp, limit, UserError } from "../.server/db";
import { findOrder } from "../.server/orders";
import { Field } from "../components/Form";
import { pageMeta } from "../lib/meta";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Tra cứu đơn hàng", "Theo dõi tình trạng đơn bằng mã đơn và số điện thoại.", "/theo-doi-don-hang", [{ name: "Tra cứu đơn" }]);

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  return attempt(async () => {
    await limit(`track:${clientIp(request)}`, 20, 900);
    const order = await findOrder(String(form.get("code") ?? ""), String(form.get("phone") ?? ""));
    if (!order) throw new UserError("Không tìm thấy đơn khớp với mã và số điện thoại này.");
    return redirect(`/don-hang/${order.code}?k=${order.accessKey}`);
  });
}

export default function TrackPage() {
  const result = useActionData<typeof action>();
  const busy = useNavigation().formMethod === "POST";
  return (
    <div className="wrap page">
      <h1>Tra cứu đơn hàng</h1>
      <p>Nhập mã đơn và số điện thoại bạn đã dùng khi đặt hàng.</p>
      <Form className="stack" method="post">
        <Field label="Mã đơn hàng" name="code" required autoComplete="off" />
        <Field label="Số điện thoại" name="phone" type="tel" required autoComplete="tel" />
        <button className="button big" disabled={busy}>Tra cứu</button>
      </Form>
      <div role="status">{result && "error" in result && <p className="alert">{result.error} Kiểm tra lại hoặc <Link to="/lien-he">liên hệ cửa hàng</Link>.</p>}</div>
    </div>
  );
}
