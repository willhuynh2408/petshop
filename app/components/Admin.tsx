import type { ReactNode } from "react";
import { paymentStatuses, statuses, type OrderSummary } from "../lib/orders";

export function Head({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="admin-head"><h1>{title}</h1>{children}</header>;
}

/** What the last action did, or why it did not. */
export function Result({ data }: { data: { ok?: string; error?: string } | undefined }) {
  return <div role="status">{data && (data.error ? <p className="alert bad">{data.error}</p> : data.ok && <p className="alert good">{data.ok}</p>)}</div>;
}

export const StatusTag = ({ status }: { status: OrderSummary["status"] }) => <span className="tag" data-status={status}>{statuses[status]}</span>;
export const PaidTag = ({ status }: { status: OrderSummary["paymentStatus"] }) => <span className="tag" data-paid={status}>{paymentStatuses[status]}</span>;

/** A one-button form for a table row. */
export const confirmFirst = (question: string) => (e: { preventDefault(): void }) => {
  if (!confirm(question)) e.preventDefault();
};
