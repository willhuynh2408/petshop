import { Form, Link, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { listCustomers, setRole } from "../../.server/admin";
import { originOf, requireAdmin, resetLink } from "../../.server/auth";
import { attempt } from "../../.server/db";
import { confirmFirst, Head, Result } from "../../components/Admin";
import { Copy } from "../../components/OrderView";
import { day, vnd } from "../../lib/util";

export async function loader({ request }: LoaderFunctionArgs) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  return { q, customers: await listCustomers(q) };
}

export async function action(args: ActionFunctionArgs): Promise<{ ok?: string; error?: string; link?: string; for?: string }> {
  const admin = await requireAdmin(args);
  const form = await args.request.formData();
  const id = String(form.get("id") ?? "");
  return attempt(async () => {
    if (form.get("intent") === "role") {
      await setRole(id, String(form.get("role")), admin.id);
      return { ok: "Đã đổi quyền. Người này cần đăng nhập lại." };
    }
    return { link: await resetLink(id, originOf(args.request), 24), for: String(form.get("email") ?? "") };
  });
}

export default function CustomersPage() {
  const { q, customers } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <>
      <Head title="Khách hàng" />
      <Result data={result} />
      {result?.link && <p className="alert">Liên kết đặt lại mật khẩu cho {result.for}, dùng một lần trong 24 giờ. Chỉ gửi cho đúng chủ tài khoản. <Copy value={result.link} label="liên kết" /><code>{result.link}</code></p>}
      <Form className="bar"><label>Tìm<input type="search" name="q" defaultValue={q} placeholder="Tên, email, số điện thoại" /></label><button className="button quiet">Tìm</button></Form>
      {!customers.length ? <p>Chưa có tài khoản nào khớp.</p> : (
        <div className="table"><table>
          <thead><tr><th>Khách</th><th>Tham gia</th><th className="num">Đơn</th><th className="num">Đã trả</th><th>Tài khoản</th></tr></thead>
          <tbody>{customers.map((c) => (
            <tr key={c.id}>
              <td>{c.name}{c.role === "admin" && <span className="tag">Quản trị</span>}<small>{c.email}{c.phone && `, ${c.phone}`}</small></td>
              <td>{day(c.at)}<small>{c.google ? "Google" : "Mật khẩu"}</small></td>
              <td className="num">{c.phone && c.orders ? <Link to={`/quan-tri/don-hang?q=${c.phone}`}>{c.orders}</Link> : c.orders}</td>
              <td className="num">{vnd(c.spent)}</td>
              <td className="inline">
                <Form method="post"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="email" value={c.email} /><button className="text-button">Tạo liên kết mật khẩu</button></Form>
                <Form method="post" onSubmit={confirmFirst(c.role === "admin" ? `Bỏ quyền quản trị của ${c.email}?` : `Cho ${c.email} toàn quyền xem đơn, sửa giá và tài khoản nhận tiền?`)}><input type="hidden" name="intent" value="role" /><input type="hidden" name="id" value={c.id} /><input type="hidden" name="role" value={c.role === "admin" ? "customer" : "admin"} /><button className="text-button">{c.role === "admin" ? "Bỏ quyền quản trị" : "Cấp quyền quản trị"}</button></Form>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
