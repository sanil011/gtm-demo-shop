import EventsPanel from "@/components/EventsPanel";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/products";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-wrap gap-6 p-8">
      <section className="min-w-0 flex-[999_1_560px]">
        <h1 className="font-display text-3xl font-bold">Products</h1>
        <p className="mb-6 mt-2 max-w-xl text-muted">
          Each Add to cart click pushes an add_to_cart event with a new event_id into the
          dataLayer. Watch it appear in the panel.
        </p>

        <div className="flex flex-wrap gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <div className="min-w-0 flex-[1_1_320px] self-start">
        <EventsPanel />
      </div>
    </main>
  );
}
