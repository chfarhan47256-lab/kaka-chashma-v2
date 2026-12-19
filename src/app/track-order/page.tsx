"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPriceCompact } from "@/lib/utils";

interface TrackedOrder {
  order_number: string;
  status: string;
  customer_name: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  shipping_city: string;
  tracking_number: string | null;
  courier_name: string | null;
  created_at: string;
  items: {
    product_name: string;
    quantity: number;
    unit_price: number;
  }[];
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  return_requested: "Return Requested",
  returned: "Returned",
  refunded: "Refunded",
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await fetch(
        `/api/orders/track?order=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Order not found");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Unable to track order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-[70vh] bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Track Your Order</h1>
          </div>
        </div>

        <div className="container-custom py-12 md:py-16">
          <div className="max-w-md mx-auto">
            <form onSubmit={handleTrack} className="space-y-5">
              <div>
                <Label htmlFor="orderNumber">Order Number</Label>
                <Input
                  id="orderNumber"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="KC-XXXXXXXX"
                  required
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="email">Email used for order</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1.5"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Searching..." : "Track Order"}
              </Button>
            </form>

            {error && (
              <p className="mt-6 text-center text-sm text-red-600">{error}</p>
            )}

            {order && (
              <div className="mt-10 border border-border p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-muted-foreground">Order Number</p>
                    <p className="font-medium text-brand-black">
                      {order.order_number}
                    </p>
                  </div>
                  <span className="bg-brand-black text-white text-xs px-3 py-1 uppercase tracking-wider">
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Date</p>
                    <p>
                      {new Date(order.created_at).toLocaleDateString("en-PK")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="font-medium">
                      {formatPriceCompact(order.total_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Payment</p>
                    <p className="capitalize">
                      {order.payment_method} ({order.payment_status})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">City</p>
                    <p>{order.shipping_city}</p>
                  </div>
                </div>

                {order.tracking_number && (
                  <div className="border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground">Tracking</p>
                    <p className="font-medium">
                      {order.courier_name}: {order.tracking_number}
                    </p>
                  </div>
                )}

                <div className="border-t border-border pt-4">
                  <p className="text-xs font-medium uppercase tracking-widest mb-3">
                    Items
                  </p>
                  {order.items?.map((item, i) => (
                    <div
                      key={i}
                      className="flex justify-between text-sm py-1"
                    >
                      <span>
                        {item.product_name} × {item.quantity}
                      </span>
                      <span>
                        {formatPriceCompact(item.unit_price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
