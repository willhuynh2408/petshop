import { useEffect } from "react";
import { data, Form, Link, useActionData, useLoaderData, useMatches, useNavigate, useRevalidator, type ActionFunctionArgs, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { getUser } from "../.server/auth";
import { getSettings } from "../.server/catalog";
import { attempt } from "../.server/db";
import { customerCancel, getOrder } from "../.server/orders";
import { qrSvg, vietqr } from "../.server/vietqr";
import { Copy, Journey, OrderLines } from "../components/OrderView";
import { Pet } from "../components/Pets";
import { notify } from "../components/Shell";
import { speciesOrder } from "../data/taxonomy";
import { addToCart, removeOrdered } from "../lib/cart";
import { privateMeta } from "../lib/meta";
import { methods, paymentStatuses } from "../lib/orders";
import { useShop } from "../lib/shop";
import { vnd, when } from "../lib/util";

export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Đơn hàng");

/** Open to the buyer's account, an admin, or anyone holding the private link. */
async function load(args: LoaderFunctionArgs | ActionFunctionArgs) {
  const url = new URL(args.request.url);
  const order = await getOrder(args.params.code ?? url.searchParams.get("ma") ?? "");
  const user = await getUser(args);
  const allowed = order && (url.searchParams.get("k") === order.accessKey || (user && (user.id === order.userId || user.role === "admin")));
  if (!allowed) throw data(null, 404);
  return order;
}

export async function loader(args: LoaderFunctionArgs) {
  const order = await load(args);
  const s = await getSettings();
  const due = order.total - order.paidAmount;
  const waiting = order.paymentMethod === "bank" && order.paymentStatus === "unpaid" && ["pending", "confirmed"].includes(order.status) && due > 0 && !!s.bankAccount;
  const pay = waiting ? {
    due, bank: s.bankName, account: s.bankAccount!, holder: s.bankHolder,
    qr: await qrSvg(vietqr({ bin: s.bankBin, account: s.bankAccount!, amount: due, content: order.code })),
    automatic: !!process.env.SEPAY_API_KEY,
  } : null;
  return { order: { ...order, adminNote: "", events: order.events.filter((e) => e.public).map((e) => ({ ...e, actor: "" })) }, pay };
}

export async function action(args: ActionFunctionArgs) {
  const order = await load(args);
  return attempt(async () => {
    await customerCancel(order.id);
    return { ok: true };
  });
}

export default function OrderPage() {
  const { order, pay } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const justPlaced = useMatches().some((m) => m.id === "confirmed");
  const { products } = useShop();
  const navigate = useNavigate();
  const { revalidate } = useRevalidator();

  useEffect(() => {
    if (justPlaced) removeOrdered(order.items.map((i) => i.sku));
  }, [justPlaced, order.code]);

  // Watch for the transfer while the customer has the page open.
  const waiting = !!pay;
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => document.visibilityState === "visible" && revalidate(), 6000);
    return () => clearInterval(t);
  }, [waiting, revalidate]);

  const again = () => {
    const wanted = order.items.reduce((n, i) => n + i.qty, 0);
    const added = order.items.reduce((n, i) => {
      const variant = products.flatMap((p) => p.variants).find((v) => v.sku === i.sku);
      return n + (variant ? addToCart(variant, i.qty) : 0);
    }, 0);
    notify(added === wanted ? "Đã thêm lại các món của đơn này vào giỏ." : `Đã thêm ${added} trên ${wanted} sản phẩm. Số còn lại không đủ hàng.`);
    if (added) navigate("/gio-hang", { viewTransition: true });
  };

  return (
    <div className="wrap page wide">
      {justPlaced && <div className="thanks" aria-hidden="true">{speciesOrder.map((s) => <Pet key={s} species={s} />)}</div>}
      <h1>{justPlaced ? "Cảm ơn bạn đã đặt hàng!" : `Đơn ${order.code}`}</h1>
      <p>
        {justPlaced && <>Mã đơn hàng của bạn là <strong className="code">{order.code}</strong>. </>}
        Đặt lúc {when(order.createdAt)}. {methods[order.paymentMethod]}: {paymentStatuses[order.paymentStatus].toLowerCase()}.
      </p>
      {order.isTest && <p className="alert">Đây là đơn thử, đặt khi cửa hàng chưa mở bán. Đừng chuyển tiền thật nếu bạn không có ý định thử thanh toán.</p>}
      {result && "error" in result && <p className="error" role="alert">{result.error}</p>}

      <div className="order-page" data-pay={waiting || undefined}>
        {pay && (
          <section className="pay-box">
            <h2>Chuyển khoản để hoàn tất</h2>
            <div className="qr" role="img" aria-label={`Mã QR chuyển ${vnd(pay.due)} đến ${pay.bank}`} dangerouslySetInnerHTML={{ __html: pay.qr }} />
            <p>Mở ứng dụng ngân hàng, quét mã. Số tiền và nội dung đã được điền sẵn.</p>
            <dl>
              <div><dt>Ngân hàng</dt><dd>{pay.bank}</dd></div>
              <div><dt>Số tài khoản</dt><dd>{pay.account} <Copy value={pay.account} label="số tài khoản" /></dd></div>
              {pay.holder && <div><dt>Chủ tài khoản</dt><dd>{pay.holder}</dd></div>}
              <div><dt>Số tiền</dt><dd>{vnd(pay.due)} <Copy value={String(pay.due)} label="số tiền" /></dd></div>
              <div><dt>Nội dung</dt><dd><strong className="code">{order.code}</strong> <Copy value={order.code} label="nội dung chuyển khoản" /></dd></div>
            </dl>
            <p role="status" className="muted">
              {pay.automatic ? "Trang này tự cập nhật khi tiền về, thường trong vài phút." : "Cửa hàng kiểm tra tài khoản rồi xác nhận. Trang này tự cập nhật khi đơn được xác nhận."}
              {" "}Đơn được giữ hàng trong 24 giờ.
            </p>
          </section>
        )}
        <section className="order">
          <Journey status={order.status} />
          {order.carrier && (
            <div className="ship"><p><b>{order.carrier}</b>{order.trackingCode && <>, mã vận đơn {order.trackingCode}</>}</p>
              {order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer">Theo dõi kiện hàng</a>}</div>
          )}
          <OrderLines order={order} />
          <p>{order.name}, {order.phone}<br />{order.address}, {order.province}{order.note && <><br />Ghi chú: {order.note}</>}</p>
          <h2>Lịch sử đơn</h2>
          <ol className="events">{order.events.map((e) => <li key={e.id}><time>{when(e.at)}</time>{e.message}</li>)}</ol>
          <div className="buy-row">
            <button className="button quiet" onClick={again}>Mua lại đơn này</button>
            {order.status === "pending" && order.paidAmount === 0 && (
              <Form method="post" onSubmit={(e) => { if (!confirm("Hủy đơn này?")) e.preventDefault(); }}><button className="button quiet">Hủy đơn</button></Form>
            )}
            <Link className="button quiet" to="/lien-he">Hỏi về đơn này</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
