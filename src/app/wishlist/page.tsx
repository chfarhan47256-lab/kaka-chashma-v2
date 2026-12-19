"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/wishlist";
import { useCartStore } from "@/store/cart";
import { formatPriceCompact } from "@/lib/utils";
import { toast } from "sonner";

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();
  const addToCart = useCartStore((s) => s.addItem);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Wishlist</h1>
            <p className="mt-2 text-sm text-muted-foreground">{items.length} items</p>
          </div>
        </div>

        <div className="container-custom py-10 md:py-14">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium text-brand-black mb-2">Your wishlist is empty</p>
              <p className="text-sm text-muted-foreground mb-8">Save your favourite frames for later.</p>
              <Button asChild><Link href="/shop">Browse Collection</Link></Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div key={item.productId} className="border border-border group">
                  <Link href={`/product/${item.slug}`} className="block relative aspect-[3/4] bg-brand-beige overflow-hidden">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 640px) 100vw, 33vw" />
                    ) : (
                      <div className="absolute inset-0 bg-brand-sand" />
                    )}
                  </Link>
                  <div className="p-4">
                    <Link href={`/product/${item.slug}`} className="text-sm font-medium hover:text-brand-gold">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm font-medium">{formatPriceCompact(item.price)}</p>
                    <div className="mt-4 flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          addToCart({
                            productId: item.productId,
                            name: item.name,
                            slug: item.slug,
                            price: item.price,
                            image: item.image,
                            maxStock: 99,
                          });
                          toast.success("Added to cart");
                        }}
                      >
                        Add to Cart
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => removeItem(item.productId)} aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
