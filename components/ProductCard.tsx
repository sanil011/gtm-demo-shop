"use client";

import ProductIcon from "@/components/ProductIcon";
import { useCart } from "@/lib/cart-context";
import { formatPrice, type Product } from "@/lib/products";
import { track } from "@/lib/track";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  function handleAddToCart() {
    addItem(product);

    // One UUID per click. Same id goes to the Pixel (browser) and CAPI (server),
    // so Meta sees two copies of the same event and counts it once.
    track(
      {
        event: "add_to_cart",
        ecommerce: {
          currency: "INR",
          value: product.price,
          items: [
            {
              item_id: product.id,
              item_name: product.name,
              price: product.price,
              quantity: 1,
            },
          ],
        },
      },
      crypto.randomUUID()
    );
  }

  return (
    <article className="flex min-w-0 flex-[1_1_220px] flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <ProductIcon productId={product.id} className="h-40 rounded-xl" iconClassName="size-20" />

      <div>
        <h2 className="text-lg font-semibold">{product.name}</h2>
        <p className="mt-1 text-muted">
          {formatPrice(product.price)} · {product.id}
        </p>
      </div>

      <button
        type="button"
        onClick={handleAddToCart}
        className="min-h-11 rounded-lg bg-primary font-semibold text-white hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Add to cart
      </button>
    </article>
  );
}
