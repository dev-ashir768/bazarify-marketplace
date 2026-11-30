"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useCartStore } from "@/features/cart/cart-store";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { cn } from "@/lib/utils";
import type { ProductWithStore } from "@/types/catalog";

type AddToCartFormProps = {
  product: ProductWithStore;
  /** Called after adding instead of going to the cart page (e.g. quick view closes itself). */
  onAdded?: () => void;
};

export function AddToCartForm({ product, onAdded }: AddToCartFormProps) {
  const router = useRouter();
  const [size, setSize] = useState(product.sizes?.[0]);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.add);

  const addToCart = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0]?.url ?? "",
        price: product.price,
        size,
        storeName: product.store.name,
      },
      quantity,
    );
    if (onAdded) onAdded();
    else router.push(routes.cart);
  };

  return (
    <div className="space-y-5">
      {product.sizes && product.sizes.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm text-ink-muted uppercase">Size:</legend>
          <div className="flex flex-wrap gap-2.5">
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={size === option}
                onClick={() => setSize(option)}
                className={cn(
                  "inline-flex h-12.5 min-w-12.5 items-center justify-center rounded-full border border-transparent bg-surface px-4 text-base whitespace-nowrap text-ink uppercase transition-colors hover:border-brand/40",
                  size === option && "border-brand text-brand",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex sm:flex-row flex-col items-center gap-3">
        <QuantityStepper value={quantity} onChange={setQuantity} size="lg" />
        <Button
          type="button"
          onClick={addToCart}
          disabled={!product.inStock}
          className="inline-flex h-14.5 items-center justify-center md:rounded-lg rounded-md bg-brand w-full px-6 text-base font-medium text-white sm:w-auto sm:flex-1 sm:max-w-100"
        >
          <ShoppingCartIcon className="size-5" />
          Add to Cart
        </Button>
      </div>

      <p className="text-lg text-ink-muted">
        Availability:{" "}
        <span className={cn("font-semibold text-base", product.inStock ? "text-ink" : "text-sale")}>
          {product.inStock ? "In stock" : "Out of stock"}
        </span>
      </p>
    </div>
  );
}
