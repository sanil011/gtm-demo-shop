import { Suspense } from "react";
import OrderView from "@/components/OrderView";

// params is runtime data, so it has to be read inside Suspense (cacheComponents is on)
async function OrderContent({ params }: PageProps<"/order/[id]">) {
  const { id } = await params;
  return <OrderView id={id} />;
}

export default function OrderPage(props: PageProps<"/order/[id]">) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-7xl p-8" />}>
      <OrderContent {...props} />
    </Suspense>
  );
}
