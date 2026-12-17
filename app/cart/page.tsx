"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import EventsPanel from "@/components/EventsPanel";
import ProductIcon from "@/components/ProductIcon";
import { useCart, type CartItem } from "@/lib/cart-context";
import { saveOrder } from "@/lib/order";
import { formatPrice } from "@/lib/products";
import { track } from "@/lib/track";

export default function CartPage() {
  const router = useRouter();
  const { items, total, removeItem, clearCart } = useCart();

  function handleRemove(item: CartItem) {
    removeItem(item.id);

    // GA4's recommended remove_from_cart: same shape as add_to_cart, with the quantity
    // and value that just left the cart. It gets its own event_id like add_to_cart does.
    track(
      {
        event: "remove_from_cart",
        ecommerce: {
          currency: "INR",
          value: item.price * item.quantity,
          items: [
            {
              item_id: item.id,
              item_name: item.name,
              price: item.price,
              quantity: item.quantity,
            },
          ],
        },
      },
      crypto.randomUUID(),
    );
  }

  function handlePlaceOrder() {
    // The order page fires the purchase event, so we only save the order and go there.
    // The id doubles as event_id for purchase (same value for the browser and server copy).
    const id = `order_${Date.now()}`;
    saveOrder({ id, total, items });
    clearCart();
    router.push(`/order/${id}`);
  }

  // Same shape as the real purchase push, built from what is in the cart now
  const preview = JSON.stringify(
    {
      event: "purchase",
      event_id: "order_<timestamp>",
      ecommerce: {
        transaction_id: "order_<timestamp>",
        currency: "INR",
        value: total,
        items: items.map((item) => ({
          item_id: item.id,
          item_name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      },
    },
    null,
    2,
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-wrap gap-6 p-8">
      <section className="min-w-0 flex-[999_1_560px]">
        <h1 className="mb-6 font-display text-3xl font-bold">Your cart</h1>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <p className="text-muted">Your cart is empty.</p>
            <Link
              href="/"
              className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary hover:text-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              ← Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="rounded-2xl border border-line bg-surface px-5 py-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-4 border-b border-line py-4 last:border-b-0"
                >
                  <ProductIcon
                    productId={item.id}
                    className="size-14 rounded-[10px]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-muted">
                      {item.id} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="grid size-11 place-items-center rounded-lg text-muted hover:bg-page hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Trash2 className="size-[18px]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
              <div>
                <p className="text-sm text-muted">Total</p>
                <p className="font-display text-3xl font-bold">
                  {formatPrice(total)}
                </p>
              </div>
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="min-h-12 rounded-lg bg-primary px-7 font-semibold text-white hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Place order
              </button>
            </div>

            <Link
              href="/"
              className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary hover:text-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              ← Continue shopping
            </Link>
          </>
        )}
      </section>

      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6 self-start">
        <aside className="min-w-0 rounded-2xl bg-panel p-5 text-panel-text">
          <h2 className="font-display text-base font-semibold text-white">
            On Place order
          </h2>
          <p className="mb-3 mt-1 text-sm text-panel-muted">
            The order ID becomes the event_id, so the browser and server copies
            of purchase match without sharing a random value.
          </p>
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-[10px] bg-panel-inner p-3 font-mono text-xs leading-relaxed">
            {`dataLayer.push({ ecommerce: null });\ndataLayer.push(${preview});`}
          </pre>
        </aside>
        <EventsPanel />
      </div>
    </main>
  );
}
