import { Form, Link, NavLink, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { originOf, requireAdmin } from "../../.server/auth";
import { attempt } from "../../.server/db";
import { listPayments, matchPayment } from "../../.server/orders";
import { Head, Result } from "../../components/Admin";
import { useShop } from "../../lib/shop";
import { vnd, when } from "../../lib/util";

export async function loader({ request }: LoaderFunctionArgs) {
  const unmatched = new URL(request.url).searchParams.get("loc") === "chua-khop";
  return { unmatched, automatic: !!process.env.SEPAY_API_KEY, payments: await listPayments(unmatched) };
}

export async function action(args: ActionFunctionArgs) {
  const admin = await requireAdmin(args);
  const form = await args.request.formData();
  return attempt(async () => {
    await matchPayment(Number(form.get("id")) || 0, String(form.get("code") ?? ""), admin, originOf(args.request));
    return { ok: "Đã gắn khoản tiền vào đơn." };
  });
}

export default function PaymentsPage() {
  const { unmatched, automatic, payments } = useLoaderData<typeof loader>();
  const { settings } = useShop();
  return (
    <>
      <Head title="Thanh toán" />
      <p>{automatic
        ? `Tiền vào ${settings.bankName} được tự động gắn vào đơn theo nội dung chuyển khoản.`
        : `Chưa bật tự động xác nhận. Khi tiền vào ${settings.bankName}, hãy mở đơn và bấm "Ghi nhận đã nhận tiền".`}
        {" "}<Link to="/quan-tri/don-hang?tinh-trang=pending&tien=unpaid">Xem đơn chờ thanh toán</Link></p>
      <Result data={useActionData<typeof action>()} />
      <div className="siblings">
        <Link to="." aria-current={unmatched ? undefined : "page"}>Tất cả</Link>
        <Link to="?loc=chua-khop" aria-current={unmatched ? "page" : undefined}>Chưa khớp đơn</Link>
      </div>
      {!payments.length ? <p>{unmatched ? "Mọi khoản tiền đều đã khớp đơn." : "Chưa có khoản tiền nào."}</p> : (
        <div className="table"><table>
          <thead><tr><th>Thời gian</th><th className="num">Số tiền</th><th>Nội dung</th><th>Đơn hàng</th></tr></thead>
          <tbody>{payments.map((p) => (
            <tr key={p.id}>
              <td>{when(p.at)}<small>{p.provider === "sepay" ? "Ngân hàng báo" : `${p.actor} ghi nhận`}</small></td>
              <td className="num"><b data-out={p.amount < 0 || undefined}>{vnd(p.amount)}</b></td>
              <td>{p.content || (p.amount < 0 ? "Hoàn tiền" : "Ghi nhận bằng tay")}{p.reference && <small>{p.reference}</small>}</td>
              <td>{p.code ? <NavLink to={`/quan-tri/don-hang/${p.code}`}>{p.code}</NavLink> : (
                <Form method="post" className="inline"><input type="hidden" name="id" value={p.id} /><input name="code" required aria-label="Mã đơn để gắn" placeholder="Mã đơn" /><button className="button quiet">Gắn</button></Form>
              )}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
