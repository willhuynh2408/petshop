import { useState } from "react";
import { Link } from "react-router";
import { journey, statuses, type Order, type OrderSummary } from "../lib/orders";
import { day, vnd } from "../lib/util";

export function Journey({ status }: { status: Order["status"] }) {
  const step = journey.findIndex((s) => s === status);
  if (step < 0) return <p className="state" data-status={status}>{statuses[status]}</p>;
  return (
    <ol className="journey" aria-label="Tình trạng đơn">
      {journey.map((s, i) => (
        <li key={s} data-done={i <= step || undefined} aria-current={i === step ? "step" : undefined}>{statuses[s]}</li>
      ))}
    </ol>
  );
}

export function OrderLines({ order }: { order: Order }) {
  return (
    <>
      <ul className="order-lines">
        {order.items.map((l) => (
          <li key={l.sku}><span>{l.name}<small>{l.variant}, {l.sku}, số lượng {l.qty}</small></span><b>{vnd(l.price * l.qty)}</b></li>
        ))}
      </ul>
      <dl className="sums">
        <div><dt>Tiền hàng</dt><dd>{vnd(order.subtotal)}</dd></div>
        {order.discount > 0 && <div><dt>Giảm giá{order.voucherCode && ` (${order.voucherCode})`}</dt><dd>−{vnd(order.discount)}</dd></div>}
        <div><dt>Phí giao hàng</dt><dd>{order.shippingFee ? vnd(order.shippingFee) : "Miễn phí"}</dd></div>
        <div className="total"><dt>Tổng thanh toán</dt><dd>{vnd(order.total)}</dd></div>
        {order.paidAmount > 0 && <div><dt>Đã nhận</dt><dd>{vnd(order.paidAmount)}</dd></div>}
      </dl>
    </>
  );
}

export function OrderRow({ order }: { order: OrderSummary }) {
  return (
    <li>
      <Link to={`/don-hang/${order.code}`} viewTransition><b>{order.code}</b><small>Đặt ngày {day(order.createdAt)}</small></Link>
      <span>{statuses[order.status]}</span>
      <b>{vnd(order.total)}</b>
    </li>
  );
}

export function Copy({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="text-button" aria-label={`Sao chép ${label}`} onClick={async () => {
      try {
        await navigator.clipboard.writeText(value);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      } catch { /* the value stays on screen to copy by hand */ }
    }}>{done ? "Đã chép" : "Sao chép"}</button>
  );
}
