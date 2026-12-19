"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import { formatPriceCompact } from "@/lib/utils";

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, clearCart } =
    useCartStore();
  const subtotal = getSubtotal();
  const shippingEstimate = subtotal >= 5000 ? 0 : 250;
  const total = subtotal + shippingEstimate;

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Shopping Cart</h1>
          </div>
        </div>

        <div className="container-custom py-10 md:py-14">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium text-brand-black mb-2">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground mb-8">
                Discover our premium collection of sunglasses.
              </p>
              <Button asChild>
                <Link href="/shop">Continue Shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-6">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.color || ""}`}
                    className="flex gap-4 border-b border-border pb-6"
                  >
                    <div className="relative h-28 w-24 flex-shrink-0 bg-brand-beige overflow-hidden">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-brand-sand" />
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between">
                        <div>
                          <Link
                            href={`/product/${item.slug}`}
                            className="text-sm font-medium text-brand-black hover:text-brand-gold"
                          >
                            {item.name}
                          </Link>
                          {item.color && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Color: {item.color}
                            </p>
                          )}
                          <p className="text-sm font-medium mt-1">
                            {formatPriceCompact(item.price)}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId, item.color)}
                          className="text-muted-foreground hover:text-red-600 transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-border">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                item.color
                              )
                            }
                            className="p-2 hover:bg-brand-cream"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                item.color
                              )
                            }
                            className="p-2 hover:bg-brand-cream"
                            aria-label="Increase"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-medium">
                          {formatPriceCompact(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={() => clearCart()}
                  className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-brand-black transition-colors"
                >
                  Clear Cart
                </button>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="border border-border bg-brand-cream/50 p-6 sticky top-28">
                  <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-6">
                    Order Summary
                  </h2>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">
                        {formatPriceCompact(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium">
                        {shippingEstimate === 0
                          ? "Free"
                          : formatPriceCompact(shippingEstimate)}
                      </span>
                    </div>
                    {subtotal < 5000 && (
                      <p className="text-xs text-muted-foreground">
                        Add {formatPriceCompact(5000 - subtotal)} more for free
                        shipping
                      </p>
                    )}
                    <div className="border-t border-border pt-3 flex justify-between">
                      <span className="font-medium">Total</span>
                      <span className="text-lg font-medium">
                        {formatPriceCompact(total)}
                      </span>
                    </div>
                  </div>

                  <Button asChild className="w-full mt-6">
                    <Link href="/checkout">Proceed to Checkout</Link>
                  </Button>

                  <Link
                    href="/shop"
                    className="block text-center mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-brand-black"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
