"use client";

import { useMemo, useState } from "react";
import { ChevronDownIcon } from "lucide-react";

import { ProductGrid } from "@/features/product/components/product-grid";
import { cn } from "@/lib/utils";
import type { Category, ProductWithStore, Store } from "@/types/catalog";

import { PickerDialog } from "./picker-dialog";
import { PriceFilterPopover, type PriceRange } from "./price-filter-popover";

type BrowseMode = "product" | "store";
type OpenDialog = "picker" | null;

type MarketplaceSectionProps = {
  products: ProductWithStore[];
  stores: Store[];
  categories: Category[];
  pageSize?: number;
};

const pillClass =
  "flex h-12.5 sm:w-auto w-full justify-center items-center gap-2 rounded-full bg-surface text-ink transition-colors hover:bg-surface/70 px-6 text-base";

export function MarketplaceSection({ products, stores, categories, pageSize = 15 }: MarketplaceSectionProps) {
  const [mode, setMode] = useState<BrowseMode>("product");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [price, setPrice] = useState<PriceRange>({});
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [visible, setVisible] = useState(pageSize);

  const results = useMemo(() => {
    return products.filter(
      (p) =>
        (mode === "product" ? !categoryId || p.categoryId === categoryId : !storeId || p.storeId === storeId) &&
        (price.min === undefined || p.price >= price.min) &&
        (price.max === undefined || p.price <= price.max),
    );
  }, [products, mode, categoryId, storeId, price]);

  // Slider runs from 0 to the most expensive product, rounded up to the next 1,000.
  const priceBounds = useMemo(
    () => ({ min: 0, max: Math.ceil(Math.max(1000, ...products.map((p) => p.price)) / 1000) * 1000 }),
    [products],
  );

  const selectedName =
    mode === "product"
      ? categories.find((c) => c.id === categoryId)?.name
      : stores.find((s) => s.id === storeId)?.name;

  const categoryCount = String(categories.length).padStart(2, "0");
  const storeCount = String(stores.length).padStart(2, "0");

  const browseLabel =
    selectedName ?? (mode === "product" ? `Browse all ${categoryCount} Categories` : `Browse all ${storeCount} Stores`);

  return (
    <section aria-labelledby="marketplace-heading" className="space-y-6 xl:space-y-9">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 id="marketplace-heading" className="text-2xl font-semibold text-ink xl:text-[34px]">
          Marketplace
        </h2>

        <div className="flex flex-wrap items-center gap-2 xl:gap-3">
          <div role="tablist" aria-label="Browse by" className="flex h-12.5 sm:w-auto w-full rounded-full bg-surface p-1">
            {(["product", "store"] as const).map((value) => (
              <button
                key={value}
                role="tab"
                type="button"
                aria-selected={mode === value}
                onClick={() => {
                  setMode(value);
                  setVisible(pageSize);
                }}
                className={cn(
                  "rounded-full text-ink transition-colors h-10 sm:w-auto w-full px-5 text-base",
                  mode === value && "bg-white text-brand",
                )}
              >
                {value === "product" ? "Product Wise" : "Store Wise"}
              </button>
            ))}
          </div>

          <button type="button" className={cn(pillClass, "text-brand")} onClick={() => setDialog("picker")}>
            {browseLabel}
            <ChevronDownIcon className="md:size-5.5 size-4" />
          </button>

          <PriceFilterPopover
            bounds={priceBounds}
            value={price}
            triggerClassName={pillClass}
            onApply={(value) => {
              setPrice(value);
              setVisible(pageSize);
            }}
          />
        </div>
      </div>

      <ProductGrid
        products={results.slice(0, visible)}
        priorityCount={5}
        emptyMessage="No products match these filters."
      />

      {visible < results.length && (
        <div className="w-full flex justify-center pt-4 max-w-80 mx-auto">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="inline-flex h-14.5 w-full items-center justify-center md:rounded-lg rounded-md bg-surface hover:bg-surface/70 px-6 text-base font-medium text-ink"
          >
            View More
          </button>
        </div>
      )}

      {mode === "product" ? (
        <PickerDialog
          open={dialog === "picker"}
          onOpenChange={(open) => setDialog(open ? "picker" : null)}
          title="Select Category"
          description={`We have almost ${categoryCount}+ categories`}
          searchPlaceholder="Search categories..."
          allLabel="All Categories"
          options={categories}
          selectedId={categoryId}
          onSelect={(id) => {
            setCategoryId(id);
            setVisible(pageSize);
          }}
        />
      ) : (
        <PickerDialog
          open={dialog === "picker"}
          onOpenChange={(open) => setDialog(open ? "picker" : null)}
          title="Select store"
          description={`We have almost ${storeCount}+ store`}
          searchPlaceholder="Search stores..."
          allLabel="All Stores"
          options={stores}
          selectedId={storeId}
          onSelect={(id) => {
            setStoreId(id);
            setVisible(pageSize);
          }}
        />
      )}

    </section>
  );
}
