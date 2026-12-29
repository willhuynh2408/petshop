import { Form, useActionData, useLoaderData, type ActionFunctionArgs } from "react-router";
import { addVoucher, listVouchers } from "../../.server/admin";
import { attempt, db } from "../../.server/db";
import { Head, Result } from "../../components/Admin";
import { Field, Select } from "../../components/Form";
import { day, vnd } from "../../lib/util";

export const loader = async () => ({ vouchers: await listVouchers() });

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const num = (k: string) => (get(k) ? Number(get(k).replace(/[.\s₫]/g, "")) : null);
  return attempt(async () => {
    if (get("intent") === "toggle") {
      await db.query("update vouchers set active = not active where code = $1", [get("code")]);
      return { ok: "Đã cập nhật mã." };
    }
    await addVoucher({ code: get("code").toUpperCase(), kind: get("kind") === "fixed" ? "fixed" : "percent", value: num("value") ?? 0, maxDiscount: num("max"), minOrder: num("min") ?? 0, usageLimit: num("limit"), endDay: get("end") });
    return { ok: `Đã tạo mã ${get("code").toUpperCase()}.` };
  });
}

export default function VouchersPage() {
  const { vouchers } = useLoaderData<typeof loader>();
  return (
    <>
      <Head title="Mã ưu đãi" />
      <Result data={useActionData<typeof action>()} />
      {vouchers.length > 0 && (
        <div className="table"><table>
          <thead><tr><th>Mã</th><th>Giảm</th><th>Điều kiện</th><th className="num">Đã dùng</th><th>Trạng thái</th></tr></thead>
          <tbody>{vouchers.map((v) => (
            <tr key={v.code}>
              <td><b>{v.code}</b></td>
              <td>{v.kind === "percent" ? `${v.value}%` : vnd(v.value)}{v.maxDiscount && <small>tối đa {vnd(v.maxDiscount)}</small>}</td>
              <td>{v.minOrder ? `Đơn từ ${vnd(v.minOrder)}` : "Mọi đơn"}{v.endsAt && <small>đến hết {day(v.endsAt)}</small>}</td>
              <td className="num">{v.used}{v.usageLimit && ` / ${v.usageLimit}`}</td>
              <td><Form method="post" className="inline">{v.active ? "Đang bật" : "Đã tắt"}<input type="hidden" name="intent" value="toggle" /><input type="hidden" name="code" value={v.code} /><button className="text-button">{v.active ? "Tắt" : "Bật"}</button></Form></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      <Form method="post" className="panel stack" key={vouchers.length}>
        <h2>Tạo mã mới</h2>
        <Field label="Mã" name="code" required maxLength={20} hint="Khách nhập mã này khi thanh toán." />
        <Select label="Cách giảm" name="kind"><option value="percent">Theo phần trăm tiền hàng</option><option value="fixed">Số tiền cố định</option></Select>
        <Field label="Mức giảm" name="value" inputMode="numeric" required hint="Ví dụ 10 cho 10%, hoặc 20000 cho 20.000 ₫." />
        <Field label="Giảm tối đa" name="max" inputMode="numeric" />
        <Field label="Cho đơn từ" name="min" inputMode="numeric" />
        <Field label="Số lượt dùng" name="limit" inputMode="numeric" />
        <Field label="Ngày kết thúc" name="end" type="date" />
        <button className="button">Tạo mã</button>
      </Form>
    </>
  );
}
