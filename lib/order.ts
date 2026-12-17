import type { CartItem } from "./cart-context";

export type Order = {
  id: string; // order_<timestamp>, also the purchase event_id
  total: number;
  items: CartItem[];
  tracked?: boolean; // true once the purchase event has been pushed
};

const keyFor = (id: string) => `demo-shop-order-${id}`;

export function saveOrder(order: Order) {
  localStorage.setItem(keyFor(order.id), JSON.stringify(order));
}

export function loadOrder(id: string): Order | null {
  const saved = localStorage.getItem(keyFor(id));
  return saved ? (JSON.parse(saved) as Order) : null;
}

// Called right after the purchase push, so a refresh doesn't fire it again
export function markTracked(id: string) {
  const order = loadOrder(id);
  if (order) {
    saveOrder({ ...order, tracked: true });
  }
}
