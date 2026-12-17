"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export default function Header() {
  const { count } = useCart();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-8 py-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="font-display text-2xl font-bold">
          Demo Shop
        </Link>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-dark">
          GTM tracking demo
        </span>
      </div>

      <Link
        href="/cart"
        className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 font-semibold hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ShoppingCart className="size-[18px]" aria-hidden="true" />
        Cart
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs text-white">
          {count}
        </span>
      </Link>
    </header>
  );
}
