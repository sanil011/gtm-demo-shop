"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import DedupPanel from "@/components/DedupPanel";
import EventsPanel from "@/components/EventsPanel";
import { loadOrder, markTracked, type Order } from "@/lib/order";
import { formatPrice } from "@/lib/products";
import { track } from "@/lib/track";

const linkButton =
  "inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 font-semibold text-white hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function OrderView({ id }: { id: string }) {
  // undefined = still reading localStorage, null = no such order
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    const saved = loadOrder(id);

    // Purchase fires once per order. We read the order fresh here (not from state), so the
    // second run of this effect in dev Strict Mode, or a page refresh, sees tracked = true.
    // event_id and transaction_id are both the order id, which is what Meta/GA4 dedupe on.
    if (saved && !saved.tracked) {
      track(
        {
          event: "purchase",
          ecommerce: {
            transaction_id: saved.id,
            currency: "INR",
            value: saved.total,
            items: saved.items.map((item) => ({
              item_id: item.id,
              item_name: item.name,
              price: item.price,
              quantity: item.quantity,
            })),
          },
        },
        saved.id
      );
      markTracked(saved.id);
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setOrder(saved);
  }, [id]);

  if (order === undefined) {
    return <main className="mx-auto w-full max-w-7xl p-8" />;
  }

  if (order === null) {
    return (
      <main className="mx-auto w-full max-w-7xl p-8">
        <div className="rounded-2xl border border-line bg-surface p-8">
          <h1 className="font-display text-3xl font-bold">Order not found</h1>
          <p className="mb-6 mt-2 text-muted">We couldn&apos;t find an order with that ID on this device.</p>
          <Link href="/" className={linkButton}>
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-wrap gap-6 p-8">
      <section className="min-w-0 flex-[999_1_520px] self-start rounded-2xl border border-line bg-surface p-8">
        <div className="grid size-14 place-items-center rounded-full bg-success-soft text-success">
          <Check className="size-7" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h1 className="mb-2 mt-4 font-display text-3xl font-bold">Order placed</h1>
        <p className="mb-6 text-muted">
          Order <strong className="text-ink">{order.id}</strong> · {itemCount}{" "}
          {itemCount === 1 ? "item" : "items"} · {formatPrice(order.total)}
        </p>

        <div className="rounded-xl bg-page p-4 font-mono text-sm leading-relaxed">
          <p className="font-medium text-primary-dark">purchase pushed to dataLayer</p>
          <p className="break-all">event_id: {order.id}</p>
          <p className="break-all">transaction_id: {order.id}</p>
        </div>

        <Link href="/" className={`mt-6 ${linkButton}`}>
          Shop again
        </Link>
      </section>

      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-6 self-start">
        <DedupPanel orderId={order.id} />
        <EventsPanel />
      </div>
    </main>
  );
}
