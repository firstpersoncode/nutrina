"use client";

import { useDeliveryScreen } from "@/app/(delivery-dashboard)/api/courier/deliveries/(routes)/client";
import type {
  CourierDelivery,
  DeliveryScreen,
} from "@/app/(delivery-dashboard)/api/courier/deliveries/(routes)/client";
import { usePickDelivery } from "@/app/(delivery-dashboard)/api/courier/deliveries/(routes)/[id]/pick/client";
import { useDeliverDelivery } from "@/app/(delivery-dashboard)/api/courier/deliveries/(routes)/[id]/deliver/client";
import { SlideToDeliver } from "./slide-to-deliver";

const fmt = (d: Date | string | null) =>
  d ? new Date(d).toLocaleString("id-ID") : "—";

export function DeliveryBoard({ initial }: { initial?: DeliveryScreen }) {
  const { data, isLoading } = useDeliveryScreen(initial);
  const screen = data ?? initial;
  const pickMut = usePickDelivery();
  const deliverMut = useDeliverDelivery();

  if (isLoading || !screen) {
    return <p className="py-12 text-center text-sm text-gray-500">Loading…</p>;
  }

  if (screen.active) {
    return (
      <ActiveDelivery
        delivery={screen.active}
        onDeliver={() => deliverMut.mutate(screen.active!.code ?? screen.active!.id)}
        delivering={deliverMut.isPending}
      />
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-500">
        Incoming deliveries (top 5, closest first)
      </h2>
      {screen.incoming.length === 0 && (
        <p className="rounded-lg border bg-white p-6 text-center text-gray-500">
          No prepared deliveries right now.
        </p>
      )}
      {screen.incoming.map((d) => (
        <div key={d.id} className="rounded-lg border bg-white p-4">
          <div className="font-medium">{d.customerName}</div>
          <div className="text-sm text-gray-600">{d.deliveryAddress}</div>
          {d.lat != null && d.lng != null && (
            <div className="mt-1 text-xs text-gray-500">
              {d.lat.toFixed(5)}, {d.lng.toFixed(5)} ·{" "}
              <a
                href={`https://maps.google.com/?q=${d.lat},${d.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-dark hover:underline"
              >
                Open in Maps →
              </a>
            </div>
          )}
          <div className="mt-1 text-xs text-gray-400">Scheduled {fmt(d.scheduledAt)}</div>
          <button
            onClick={() => pickMut.mutate(d.code ?? d.id)}
            disabled={pickMut.isPending}
            className="mt-3 w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {pickMut.isPending ? "Picking…" : "Pick this delivery"}
          </button>
        </div>
      ))}
      {pickMut.isError && <p className="text-sm text-red-600">{pickMut.error.message}</p>}
    </div>
  );
}

function ActiveDelivery({
  delivery,
  onDeliver,
  delivering,
}: {
  delivery: CourierDelivery;
  onDeliver: () => void;
  delivering: boolean;
}) {
  const delivered = delivery.status === "delivered" || Boolean(delivery.deliveredAt);
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-gray-500">Active delivery</h2>
      <div className="rounded-lg border bg-white p-5">
        <div className="text-lg font-medium">{delivery.customerName}</div>
        <a href={`tel:${delivery.customerPhone}`} className="text-sm text-brand-dark">
          {delivery.customerPhone}
        </a>
        <div className="mt-2 text-gray-600">{delivery.deliveryAddress}</div>
        <div className="mt-1 text-xs text-gray-400">Scheduled {fmt(delivery.scheduledAt)}</div>
        {delivery.lat != null && delivery.lng != null && (
          <div className="mt-2 text-sm">
            <span className="text-xs text-gray-500">
              {delivery.lat.toFixed(5)}, {delivery.lng.toFixed(5)}
            </span>{" "}
            <a
              href={`https://maps.google.com/?q=${delivery.lat},${delivery.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-brand-dark hover:underline"
            >
              Open in Maps →
            </a>
          </div>
        )}
      </div>

      {delivered ? (
        <div className="rounded-lg border bg-green-50 p-4 text-center text-sm text-green-800">
          Delivered at {fmt(delivery.deliveredAt)}. Awaiting admin to finish.
        </div>
      ) : (
        <SlideToDeliver onComplete={onDeliver} pending={delivering} />
      )}
    </div>
  );
}
