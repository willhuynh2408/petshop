import { useState } from "react";
import { data, Form, Link, useActionData, useLoaderData, useNavigation, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { originOf, requireAdmin } from "../../.server/auth";
import { attempt, UserError } from "../../.server/db";
import { getOrder, moveOrder, paymentsOf, recordManual, saveAdminNote, updateShipment } from "../../.server/orders";
import { confirmFirst, Head, PaidTag, Result, StatusTag } from "../../components/Admin";
import { Field } from "../../components/Form";
import { Copy, OrderLines } from "../../components/OrderView";
import { methods, nextStatuses, type Status } from "../../lib/orders";
import { useShop } from "../../lib/shop";
import { vnd, when } from "../../lib/util";

export async function loader({ params }: LoaderFunctionArgs) {
  const order = await getOrder(params.code!);
  if (!order) throw data(null, 404);
  return { order, payments: await paymentsOf(order.id) };
}

export async function action(args: ActionFunctionArgs) {
  const admin = await requireAdmin(args);
  const form = await args.request.formData();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const origin = originOf(args.request);
  return attempt(async () => {
    const order = await getOrder(args.params.code!);
    if (!order) throw new UserError("Không tìm thấy đơn này.");
    const ship = { carrier: get("carrier").slice(0, 100), trackingCode: get("trackingCode").slice(0, 100), trackingUrl: get("trackingUrl").slice(0, 500), restock: form.has("restock") };
    switch (get("intent")) {
      case "move":
        await moveOrder(order.id, get("to"), admin, ship, origin);
        return { ok: "Đã cập nhật tình trạng đơn." };
      case "ship":
        await updateShipment(order.id, admin, ship);
        return { ok: "Đã lưu thông tin vận chuyển." };
      case "note":
        await saveAdminNote(order.id, get("note"));
        return { ok: "Đã lưu ghi chú." };
      case "receive":
      case "refund": {
        const amount = Number(get("amount").replace(/[.\s₫]/g, ""));
        await recordManual(order.id, get("intent") === "refund" ? -amount : amount, get("reference"), admin, origin);
        return { ok: get("intent") === "refund" ? "Đã ghi nhận khoản hoàn." : "Đã ghi nhận tiền." };
      }
      default:
        throw new UserError("Vui lòng tải lại trang rồi thử lại.");
    }
  });
}

const verbs: Partial<Record<Status, string>> = {
  confirmed: "Xác nhận đơn", packing: "Bắt đầu chuẩn bị hàng", shipping: "Giao cho đơn vị vận chuyển", delivered: "Đã giao thành công",
  returning: "Bắt đầu đổi trả", returned: "Đã nhận lại hàng", cancelled: "Hủy đơn",
};

const ShipFields = ({ o }: { o: { carrier: string | null; trackingCode: string | null; trackingUrl: string | null } }) => (
  <>
    <Field label="Đơn vị vận chuyển" name="carrier" required defaultValue={o.carrier ?? ""} />
    <Field label="Mã vận đơn" name="trackingCode" defaultValue={o.trackingCode ?? ""} />
    <Field label="Đường dẫn theo dõi" name="trackingUrl" type="url" defaultValue={o.trackingUrl ?? ""} />
  </>
);

export default function AdminOrder() {
  const { order: o, payments } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  const { settings } = useShop();
  const [money, setMoney] = useState<"receive" | "refund" | null>(null);
  const next = nextStatuses[o.status];
  const waitingForMoney = o.paymentMethod === "bank" && o.paymentStatus !== "paid";
  const due = o.total - o.paidAmount;
  return (
    <>
      <Head title={`Đơn ${o.code}`}>
        <StatusTag status={o.status} /><PaidTag status={o.paymentStatus} />{o.isTest && <span className="tag">Đơn thử</span>}
        <button className="button quiet" onClick={() => print()}>In phiếu giao hàng</button>
      </Head>
      <Result data={result} />
      <div className="two">
        <div className="col">
          <section className="panel order">
            <p className="slip-shop">{settings.name}{settings.hotline && `, ${settings.hotline}`}<br />Đơn {o.code}, {when(o.createdAt)}</p>
            <h2>Giao đến</h2>
            <p>{o.name}, <a href={`tel:${o.phone}`}>{o.phone}</a><br />{o.address}, {o.province}</p>
            <p className="screen-only"><Copy value={`${o.name}, ${o.phone}, ${o.address}, ${o.province}`} label="địa chỉ giao hàng" /></p>
            {o.note && <p><b>Ghi chú của khách:</b> {o.note}</p>}
            <OrderLines order={o} />
            <p className="slip-only"><b>{due > 0 ? `Thu khi giao: ${vnd(due)}` : "Đã thanh toán, không thu thêm"}</b></p>
          </section>
          <section className="panel screen-only">
            <h2>Lịch sử</h2>
            <ol className="events">{o.events.map((e) => <li key={e.id}><time>{when(e.at)}</time>{e.message}<small>{e.actor}</small></li>)}</ol>
          </section>
        </div>
        <div className="col screen-only">
          <section className="panel" key={o.status}>
            <h2>Giao hàng</h2>
            {o.carrier && <p>{o.carrier}{o.trackingCode && `, mã vận đơn ${o.trackingCode}`}{o.trackingUrl && <><br /><a href={o.trackingUrl} target="_blank" rel="noreferrer">Theo dõi kiện hàng</a></>}</p>}
            {waitingForMoney && ["pending", "confirmed"].includes(o.status) && <p>Đơn chuyển khoản chỉ chuẩn bị được sau khi nhận đủ tiền.</p>}
            {!next.length && <p>Đơn đã kết thúc.</p>}
            {next.filter((s) => !(waitingForMoney && s === "packing") && !(waitingForMoney && o.status === "pending" && s === "confirmed")).map((s) => (
              <Form method="post" key={s} className="stack" onSubmit={s === "cancelled" ? confirmFirst("Hủy đơn này và trả hàng về kho?") : undefined}>
                <input type="hidden" name="intent" value="move" /><input type="hidden" name="to" value={s} />
                {s === "shipping" && <ShipFields o={o} />}
                {s === "returned" && <label className="check"><input type="checkbox" name="restock" />Hàng còn bán được, cộng lại vào kho</label>}
                <button className={s === "cancelled" || s === "returning" ? "button quiet" : "button"} disabled={busy}>{verbs[s]}</button>
              </Form>
            ))}
            {["shipping", "delivered"].includes(o.status) && (
              <details><summary>Sửa thông tin vận chuyển</summary>
                <Form method="post" className="stack"><input type="hidden" name="intent" value="ship" /><ShipFields o={o} /><button className="button quiet" disabled={busy}>Lưu</button></Form></details>
            )}
          </section>
          <section className="panel">
            <h2>Thanh toán</h2>
            <p>{methods[o.paymentMethod]}. Đã nhận {vnd(o.paidAmount)} trên {vnd(o.total)}.</p>
            {payments.length > 0 && <ul className="money">{payments.map((p) => (
              <li key={p.id}><span>{when(p.at)}<small>{p.provider === "sepay" ? "Ngân hàng báo" : p.actor}{p.reference && `, ${p.reference}`}</small></span><b data-out={p.amount < 0 || undefined}>{vnd(p.amount)}</b></li>
            ))}</ul>}
            {!money && <div className="buy-row">
              {due > 0 && !["cancelled", "returned"].includes(o.status) && <button className="button" onClick={() => setMoney("receive")}>Ghi nhận đã nhận tiền</button>}
              {o.paidAmount > 0 && <button className="button quiet" onClick={() => setMoney("refund")}>Ghi nhận đã hoàn tiền</button>}
            </div>}
            {money && (
              <Form method="post" className="stack" key={`${money}${o.paidAmount}`} onSubmit={() => setMoney(null)}>
                <input type="hidden" name="intent" value={money} />
                <Field label={money === "receive" ? "Số tiền đã nhận" : "Số tiền đã hoàn"} name="amount" inputMode="numeric" required
                  defaultValue={money === "receive" ? due : ["cancelled", "returned"].includes(o.status) ? o.paidAmount : Math.max(0, o.paidAmount - o.total) || ""} />
                <Field label="Mã giao dịch hoặc ghi chú" name="reference" />
                <p className="muted">{money === "receive" ? `Kiểm tra tiền đã vào ${settings.bankName} trước khi ghi nhận.` : "Bạn tự chuyển trả khách qua ngân hàng, rồi ghi lại ở đây."}</p>
                <div className="buy-row"><button className="button" disabled={busy}>Ghi nhận</button><button type="button" className="button quiet" onClick={() => setMoney(null)}>Đóng</button></div>
              </Form>
            )}
          </section>
          <section className="panel">
            <h2>Ghi chú nội bộ</h2>
            <Form method="post" className="stack"><input type="hidden" name="intent" value="note" />
              <Field label="Khách không thấy ghi chú này" name="note" area defaultValue={o.adminNote} /><button className="button quiet" disabled={busy}>Lưu ghi chú</button></Form>
            <p>{o.email && <>Email: {o.email}<br /></>}<Link to={`/don-hang/${o.code}?k=${o.accessKey}`}>Xem trang đơn của khách</Link></p>
          </section>
        </div>
      </div>
    </>
  );
}
