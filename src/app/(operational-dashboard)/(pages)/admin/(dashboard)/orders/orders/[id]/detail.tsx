"use client";

import Link from "next/link";
import { useOrder } from "@/app/(operational-dashboard)/api/admin/orders/(routes)/[id]/client";
import type { OrderDetail } from "@/app/(operational-dashboard)/api/admin/orders/(routes)/[id]/client";
import { StatusBadge } from "@/app/(operational-dashboard)/components/status-badge";
import { idr, dateTime, shortDate } from "@/app/(operational-dashboard)/lib/format";
import { fileUrl } from "@/app/(operational-dashboard)/lib/env";
import { OrderActions } from "../components/order-actions";

export default function Detail({ id }: { id: string }) {
  const { data, isLoading } = useOrder(id);
  if (isLoading) return <div className="p-4 text-sm text-gray-500">Loading…</div>;
  if (!data) return <div className="p-4 text-sm text-gray-500">Not found</div>;
  const order = data as NonNullable<OrderDetail>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/orders/orders" className="text-sm text-brand-dark hover:underline">
          ← Orders
        </Link>
        <h1 className="text-2xl font-semibold">Order {order.code ?? order.id.slice(0, 8)}</h1>
        <StatusBadge status={order.status} />
        <div className="ml-auto">
          <OrderActions code={order.code ?? order.id} status={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card title="Customer">
          <div className="font-medium">{order.customer?.name}</div>
          <div className="text-sm text-gray-500">{order.customer?.email}</div>
          <div className="text-sm text-gray-500">{order.customer?.phone}</div>
        </Card>
        <Card title="Schedule">
          <Row k="Starts" v={shortDate(order.startsAt)} />
          <Row k="Ends" v={shortDate(order.endsAt)} />
          <Row k="Delivery time" v={order.deliveryTime ?? "—"} />
        </Card>
        <Card title="Billing">
          <Row k="Fees" v={idr(order.fees)} />
          <Row k="Total" v={idr(order.total)} />
          <Row k="Promo" v={order.promo?.code ?? "—"} />
        </Card>
      </div>

      <Section title="Items">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-600">
            <tr><th className="px-4 py-2">Product</th><th className="px-4 py-2">Price</th><th className="px-4 py-2">Note</th></tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.id} className="border-b last:border-0">
                <td className="px-4 py-2">{it.product?.title}</td>
                <td className="px-4 py-2">{idr(it.product?.price ?? 0)}</td>
                <td className="px-4 py-2 text-gray-500">{it.note ?? "—"}</td>
              </tr>
            ))}
            {order.items.length === 0 && <tr><td colSpan={3} className="px-4 py-4 text-center text-gray-500">No items</td></tr>}
          </tbody>
        </table>
      </Section>

      <Section title="Fulfillment">
        {order.fulfillments.length === 0 ? (
          <Empty />
        ) : (
          <ul className="divide-y">
            {order.fulfillments.map((f) => (
              <li key={f.id} className="px-4 py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">
                    {f.code ? (
                      <a href={`/admin/fulfillments/${f.code}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-brand-dark hover:underline">
                        {f.code}
                      </a>
                    ) : <span className="font-mono text-xs">—</span>}
                    {" "}· started {dateTime(f.startedAt)}
                  </span>
                  <StatusBadge status={f.status} />
                </div>
                {f.paymentProofs.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-3 text-xs">
                    {f.paymentProofs.map((pp) => (
                      <a key={pp.id} href={fileUrl(pp.objectKey ?? pp.url)} target="_blank" rel="noopener noreferrer" className="text-brand-dark hover:underline">
                        Proof: {pp.fileName ?? "image"}
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      {order.receipts.length > 0 && (
        <Section title="Receipt">
          <ul className="divide-y">
            {order.receipts.map((rc) => (
              <li key={rc.id} className="px-4 py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">
                    {rc.code ? (
                      <a href={`/admin/receipts/${rc.code}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-brand-dark hover:underline">
                        {rc.code}
                      </a>
                    ) : <span className="font-mono text-xs">—</span>}
                    {" "}· started {dateTime(rc.startedAt)}
                  </span>
                  <StatusBadge status={rc.status} />
                </div>
                {rc.refundProofs.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-3 text-xs">
                    {rc.refundProofs.map((pp) => (
                      <a key={pp.id} href={fileUrl(pp.objectKey ?? pp.url)} target="_blank" rel="noopener noreferrer" className="text-brand-dark hover:underline">
                        Proof: {pp.fileName ?? "image"}
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Section title="Payments">
          {order.payments.length === 0 ? <Empty /> : (
            <ul className="divide-y">
              {order.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between px-4 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    {p.code ? (
                      <a href={`/admin/orders/invoices/${p.code}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-brand-dark hover:underline">
                        {p.code}
                      </a>
                    ) : null}
                    {idr(p.total)} · {p.method ?? "—"}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-gray-500">{dateTime(p.paidAt)}</span>
                    <StatusBadge status={p.status} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Refunds">
          {order.refunds.length === 0 ? <Empty /> : (
            <ul className="divide-y">
              {order.refunds.map((r) => (
                <li key={r.id} className="flex items-center justify-between px-4 py-2 text-sm">
                  <span>
                    {r.code ? (
                      <a href={`/admin/orders/refunds/${r.code}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-brand-dark hover:underline">
                        {r.code}
                      </a>
                    ) : null}{" "}
                    {idr(r.total)}{r.bankName ? ` · ${r.bankName}` : ""}
                  </span>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="mb-2 text-xs font-semibold uppercase text-gray-400">{title}</div>
      {children}
    </div>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-white">
      <div className="border-b bg-gray-50 px-4 py-2 text-sm font-semibold">{title}</div>
      {children}
    </div>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{k}</span>
      <span>{v}</span>
    </div>
  );
}
function Empty() {
  return <div className="px-4 py-4 text-center text-sm text-gray-500">None</div>;
}
