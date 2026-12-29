import { journey, statuses, type Order } from "../lib/orders";
import { vnd } from "../lib/util";

export function OrderView({ order }: { order: Order }) {
  const step = journey.findIndex((s) => s === order.status);
  return (
    <div className="order">
      {step >= 0 ? (
        <ol className="journey" aria-label="Tình trạng đơn">
          {journey.map((s, i) => (
            <li key={s} data-done={i <= step || undefined} aria-current={i === step ? "step" : undefined}>{statuses[s]}</li>
          ))}
        </ol>
      ) : (
        <p><b>{statuses[order.status]}</b></p>
      )}
      <ul>
        {order.lines.map((l) => (
          <li key={l.sku}><span>{l.name}<small>{l.variant}, số lượng {l.qty}</small></span><b>{vnd(l.price * l.qty)}</b></li>
        ))}
      </ul>
      <dl><div className="total"><dt>Tổng tiền hàng</dt><dd>{vnd(order.total)}</dd></div></dl>
      <p className="muted">Người nhận: {order.customer.name}. Địa chỉ: {order.customer.address}</p>
    </div>
  );
}
