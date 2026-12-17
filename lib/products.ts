export type Product = {
  id: string; // SKU, also used as GA4 item_id
  name: string;
  price: number;
};

export const products: Product[] = [
  { id: "SKU_TEE", name: "Basic tee", price: 799 },
  { id: "SKU_MUG", name: "Ceramic mug", price: 449 },
  { id: "SKU_POSTER", name: "Art poster", price: 599 },
];

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number) {
  return priceFormatter.format(amount);
}
