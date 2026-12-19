"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { formatPriceCompact, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { toast } from "sonner";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const primaryImage =
    product.images?.find((img) => img.is_primary)?.url ||
    product.images?.[0]?.url ||
    null;
  const discount = calculateDiscount(product.regular_price, product.sale_price);
  const displayPrice = product.sale_price ?? product.regular_price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock_quantity < 1) {
      toast.error("This product is out of stock");
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: displayPrice,
      image: primaryImage,
      maxStock: product.stock_quantity,
    });
    toast.success("Added to cart");
  };

  return (
    <Link href={`/product/${product.slug}`} className="product-card group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-brand-beige">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-brand-sand to-brand-beige" />
        )}

        {discount > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-brand-black px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white">
            -{discount}%
          </span>
        )}

        {product.is_new_arrival && discount === 0 && (
          <span className="absolute top-3 left-3 z-10 bg-brand-gold px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-brand-black">
            New
          </span>
        )}

        {product.stock_quantity < 1 && (
          <span className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 text-sm font-medium uppercase tracking-wider">
            Out of Stock
          </span>
        )}

        <button
          className="absolute top-3 right-3 z-10 p-2 bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
          aria-label="Add to wishlist"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toast.success("Added to wishlist");
          }}
        >
          <Heart className="h-4 w-4 text-brand-black" />
        </button>

        <button
          className="absolute bottom-0 left-0 right-0 z-10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-brand-black text-white text-xs font-medium uppercase tracking-wider py-3 hover:bg-brand-dark"
          onClick={handleAddToCart}
        >
          Add to Cart
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-medium text-brand-black group-hover:text-brand-gold transition-colors line-clamp-1">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm font-medium text-brand-black">
            {formatPriceCompact(displayPrice)}
          </span>
          {product.sale_price && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPriceCompact(product.regular_price)}
            </span>
          )}
        </div>
        {product.average_rating > 0 && (
          <div className="mt-1.5 flex items-center gap-1">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg
                  key={i}
                  className={`h-3 w-3 ${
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
            <span className="text-[10px] text-muted-foreground">
              ({product.review_count})
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
