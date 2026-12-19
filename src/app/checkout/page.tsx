"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCartStore } from "@/store/cart";
import { formatPriceCompact } from "@/lib/utils";
import { toast } from "sonner";

const PAKISTAN_PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
];

type PaymentMethod = "cod" | "jazzcash" | "easypaisa" | "card";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");

  const subtotal = getSubtotal();
  const shipping = subtotal >= 5000 ? 0 : 250;
  const total = subtotal + shipping;

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    province: "",
    postalCode: "",
    notes: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    // Basic validation
    if (
      !form.fullName ||
      !form.email ||
      !form.phone ||
      !form.addressLine1 ||
      !form.city ||
      !form.province
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: items.map((i) => ({
            productId: i.productId,
            name: i.name,
            sku: i.slug,
            price: i.price,
            quantity: i.quantity,
            color: i.color,
            image: i.image,
          })),
          paymentMethod,
          subtotal,
          shippingAmount: shipping,
          totalAmount: total,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to place order");
      }

      clearCart();

      if (paymentMethod === "cod") {
        router.push(`/order-confirmation?order=${data.orderNumber}`);
      } else {
        // Redirect to payment provider or show payment instructions
        router.push(
          `/order-confirmation?order=${data.orderNumber}&payment=${paymentMethod}`
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <Header />
        <main className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium mb-4">Your cart is empty</p>
            <Button asChild>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-10 md:py-14">
            <h1 className="heading-section text-brand-black">Checkout</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="container-custom py-10 md:py-14">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
              {/* Form */}
              <div className="lg:col-span-3 space-y-10">
                {/* Contact */}
                <section>
                  <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-6">
                    Contact Information
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        required
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone *</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="03XX XXXXXXX"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </section>

                {/* Shipping */}
                <section>
                  <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-6">
                    Shipping Address
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor="addressLine1">Address *</Label>
                      <Input
                        id="addressLine1"
                        name="addressLine1"
                        value={form.addressLine1}
                        onChange={handleChange}
                        required
                        className="mt-1.5"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="addressLine2">
                        Apartment, suite, etc. (optional)
                      </Label>
                      <Input
                        id="addressLine2"
                        name="addressLine2"
                        value={form.addressLine2}
                        onChange={handleChange}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        required
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="province">Province *</Label>
                      <select
                        id="province"
                        name="province"
                        value={form.province}
                        onChange={handleChange}
                        required
                        className="mt-1.5 flex h-11 w-full border border-border bg-white px-4 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
                      >
                        <option value="">Select province</option>
                        {PAKISTAN_PROVINCES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        value={form.postalCode}
                        onChange={handleChange}
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </section>

                {/* Payment Method */}
                <section>
                  <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-6">
                    Payment Method
                  </h2>
                  <div className="space-y-3">
                    {[
                      {
                        id: "cod" as const,
                        label: "Cash on Delivery",
                        desc: "Pay when you receive your order",
                      },
                      {
                        id: "jazzcash" as const,
                        label: "JazzCash",
                        desc: "Mobile wallet payment",
                      },
                      {
                        id: "easypaisa" as const,
                        label: "Easypaisa",
                        desc: "Mobile wallet payment",
                      },
                      {
                        id: "card" as const,
                        label: "Credit / Debit Card",
                        desc: "Secure card payment",
                      },
                    ].map((method) => (
                      <label
                        key={method.id}
                        className={`flex items-start gap-3 border p-4 cursor-pointer transition-colors ${
                          paymentMethod === method.id
                            ? "border-brand-black bg-brand-cream/50"
                            : "border-border hover:border-brand-black/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id)}
                          className="mt-1"
                        />
                        <div>
                          <p className="text-sm font-medium text-brand-black">
                            {method.label}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {method.desc}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </section>

                {/* Notes */}
                <section>
                  <Label htmlFor="notes">Order Notes (optional)</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={3}
                    className="mt-1.5 w-full border border-border bg-white px-4 py-3 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
                    placeholder="Special instructions for delivery..."
                  />
                </section>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-2">
                <div className="border border-border bg-brand-cream/50 p-6 sticky top-28">
                  <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-6">
                    Order Summary
                  </h2>

                  <div className="space-y-4 mb-6">
                    {items.map((item) => (
                      <div
                        key={`${item.productId}-${item.color || ""}`}
                        className="flex justify-between text-sm"
                      >
                        <span className="text-brand-dark">
                          {item.name}
                          {item.color ? ` (${item.color})` : ""} ×{" "}
                          {item.quantity}
                        </span>
                        <span className="font-medium">
                          {formatPriceCompact(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 text-sm border-t border-border pt-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPriceCompact(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>
                        {shipping === 0
                          ? "Free"
                          : formatPriceCompact(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-3">
                      <span className="font-medium">Total</span>
                      <span className="text-lg font-medium">
                        {formatPriceCompact(total)}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full mt-6"
                    disabled={loading}
                  >
                    {loading
                      ? "Placing Order..."
                      : paymentMethod === "cod"
                        ? "Place Order"
                        : "Continue to Payment"}
                  </Button>

                  <p className="mt-4 text-[11px] text-center text-muted-foreground">
                    By placing your order you agree to our Terms & Conditions
                    and Privacy Policy.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </>
  );
}
