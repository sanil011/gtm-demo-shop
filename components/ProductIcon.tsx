import { Coffee, Image as ImageIcon, Shirt } from "lucide-react";

// Icon and tint per product, shared by the product cards and the cart rows
const looks: Record<string, { icon: typeof Shirt; box: string }> = {
  SKU_TEE: { icon: Shirt, box: "bg-tee-soft text-primary" },
  SKU_MUG: { icon: Coffee, box: "bg-mug-soft text-mug" },
  SKU_POSTER: { icon: ImageIcon, box: "bg-success-soft text-success" },
};

type Props = {
  productId: string;
  className?: string; // size and radius of the tinted box
  iconClassName?: string;
};

export default function ProductIcon({ productId, className = "", iconClassName = "size-8" }: Props) {
  const look = looks[productId];
  const Icon = look.icon;

  return (
    <div className={`grid shrink-0 place-items-center ${look.box} ${className}`}>
      <Icon className={iconClassName} strokeWidth={1.5} aria-hidden="true" />
    </div>
  );
}
