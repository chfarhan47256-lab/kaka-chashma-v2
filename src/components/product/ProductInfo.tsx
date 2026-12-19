"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatPriceCompact, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";

interface ProductInfoProps {
  product: Product;
}

export function ProductInfo({ product }: ProductInfoProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0] || undefined
  );
  const addItem = useCartStore((s) => s.addItem);
  const { addItem: addWishlist, removeItem: removeWishlist, isInWishlist } = useWishlistStore();
  const inWishlist = isInWishlist(product.id);

  const discount = calculateDiscount(product.regular_price, product.sale_price);
  const displayPrice = product.sale_price ?? product.regular_price;
  const inStock = product.stock_quantity > 0;

  const handleAddToCart = () => {
    if (!inStock) {
      toast.error("This product is out of stock");
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: displayPrice,
      image: product.images?.[0]?.url || null,
      color: selectedColor,
      maxStock: product.stock_quantity,
      quantity,
    });
    toast.success(`${product.name} added to cart`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    window.location.href = "/checkout";
  };

  return (
    <div className="flex flex-col">
      {/* Breadcrumb */}
      <nav className="mb-4 text-xs text-muted-foreground">
        <Link href="/shop" className="hover:text-brand-black">
          Shop
        </Link>
        {product.category && (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-brand-black"
            >
              {product.category.name.replace(" Sunglasses", "")}
            </Link>
          </>
        )}
      </nav>

      <h1 className="font-serif text-2xl md:text-3xl font-medium text-brand-black tracking-tight">
        {product.name}
      </h1>

      {product.sku && (
        <p className="mt-1 text-xs text-muted-foreground">SKU: {product.sku}</p>
      )}

      {/* Rating */}
      {product.average_rating > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                className={`h-4 w-4 ${
                  i < Math.round(product.average_rating)
                    ? "text-brand-gold fill-brand-gold"
                    : "text-border"
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-sm text-muted-foreground">
            {product.average_rating.toFixed(1)} ({product.review_count} reviews)
          </span>
        </div>
      )}

      {/* Price */}
      <div className="mt-6 flex items-baseline gap-3">
        <span className="text-2xl font-medium text-brand-black">
          {formatPriceCompact(displayPrice)}
        </span>
        {product.sale_price && (
          <>
            <span className="text-base text-muted-foreground line-through">
              {formatPriceCompact(product.regular_price)}
            </span>
            <span className="bg-brand-black px-2 py-0.5 text-xs font-medium text-white">
              -{discount}%
            </span>
          </>
        )}
      </div>

      {/* Short description */}
      {product.short_description && (
        <p className="mt-4 text-sm leading-relaxed text-brand-muted">
          {product.short_description}
        </p>
      )}

      {/* Colors */}
      {product.colors && product.colors.length > 0 && (
        <div className="mt-8">
          <p className="text-xs font-medium uppercase tracking-widest text-brand-black mb-3">
            Color: <span className="normal-case tracking-normal">{selectedColor}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`px-4 py-2 text-sm border transition-colors ${
                  selectedColor === color
                    ? "border-brand-black bg-brand-black text-white"
                    : "border-border text-brand-dark hover:border-brand-black"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity */}
      <div className="mt-8">
        <p className="text-xs font-medium uppercase tracking-widest text-brand-black mb-3">
          Quantity
        </p>
        <div className="flex items-center border border-border w-fit">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="p-3 hover:bg-brand-cream transition-colors"
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-sm font-medium">{quantity}</span>
          <button
            onClick={() =>
              setQuantity(Math.min(product.stock_quantity, quantity + 1))
            }
            className="p-3 hover:bg-brand-cream transition-colors"
            disabled={quantity >= product.stock_quantity}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stock status */}
      <p className="mt-4 text-sm">
        {inStock ? (
          product.stock_quantity <= product.low_stock_threshold ? (
            <span className="text-amber-600">
              Only {product.stock_quantity} left in stock
            </span>
          ) : (
            <span className="text-green-700">In Stock</span>
          )
        ) : (
          <span className="text-red-600">Out of Stock</span>
        )}
      </p>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          onClick={handleAddToCart}
          disabled={!inStock}
          className="flex-1"
        >
          <ShoppingBag className="h-4 w-4" />
          Add to Cart
        </Button>
        <Button
          variant="secondary"
          onClick={handleBuyNow}
          disabled={!inStock}
          className="flex-1"
        >
          Buy Now
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (inWishlist) {
              removeWishlist(product.id);
              toast.success("Removed from wishlist");
            } else {
              addWishlist({
                productId: product.id,
                name: product.name,
                slug: product.slug,
                price: displayPrice,
                image: product.images?.[0]?.url || null,
              });
              toast.success("Added to wishlist");
            }
          }}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-5 w-5 ${inWishlist ? "fill-brand-black" : ""}`} />
        </Button>
      </div>
    </div>
  );
}
