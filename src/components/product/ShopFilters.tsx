"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import type { ProductCategory } from "@/types";

interface ShopFiltersProps {
  categories: ProductCategory[];
}

export function ShopFilters({ categories }: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      params.delete("page"); // reset to page 1
      router.push(`/shop?${params.toString()}`);
    },
    [router, searchParams]
  );

  const currentCategory = searchParams.get("category") || "";
  const currentSort = searchParams.get("sort") || "newest";
  const inStock = searchParams.get("stock") === "1";

  return (
    <div className="space-y-8">
      {/* Sort */}
      <div>
        <h3 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
          Sort By
        </h3>
        <select
          value={currentSort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="w-full border border-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
          Categories
        </h3>
        <ul className="space-y-2">
          <li>
            <button
              onClick={() => updateParam("category", null)}
              className={`text-sm transition-colors ${
                !currentCategory
                  ? "font-medium text-brand-black"
                  : "text-muted-foreground hover:text-brand-black"
              }`}
            >
              All
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => updateParam("category", cat.slug)}
                className={`text-sm transition-colors ${
                  currentCategory === cat.slug
                    ? "font-medium text-brand-black"
                    : "text-muted-foreground hover:text-brand-black"
                }`}
              >
                {cat.name.replace(" Sunglasses", "")}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
          Availability
        </h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) =>
              updateParam("stock", e.target.checked ? "1" : null)
            }
            className="h-4 w-4 border-border text-brand-black focus:ring-brand-gold"
          />
          <span className="text-sm text-brand-dark">In Stock Only</span>
        </label>
      </div>

      {/* Clear filters */}
      {(currentCategory || currentSort !== "newest" || inStock) && (
        <button
          onClick={() => router.push("/shop")}
          className="text-xs font-medium uppercase tracking-wider text-brand-gold hover:text-brand-black transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}
