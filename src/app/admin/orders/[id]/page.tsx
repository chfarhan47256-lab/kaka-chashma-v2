import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPriceCompact } from "@/lib/utils";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select(
      `
      *,
      items:order_items(*)
    `
    )
    .eq("id", id)
    .single();

  if (!order) notFound();

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/admin/orders"
          className="text-xs text-muted-foreground hover:text-brand-black"
        >
          ← Back to Orders
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4 mt-2">
          <div>
            <h1 className="font-serif text-2xl font-medium text-brand-black">
              {order.order_number}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Placed{" "}
              {new Date(order.created_at).toLocaleString("en-PK", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
          <span className="px-3 py-1 text-xs uppercase tracking-wider font-medium bg-brand-black text-white">
            {order.status.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-border">
            <div className="p-5 border-b border-border">
              <h2 className="text-xs font-medium uppercase tracking-widest">
                Items
              </h2>
            </div>
            <div className="divide-y divide-border">
              {order.items?.map(
                (item: {
                  id: string;
                  product_name: string;
                  product_sku: string;
                  color: string | null;
                  quantity: number;
                  unit_price: number;
                  total_price: number;
                }) => (
                  <div
                    key={item.id}
                    className="flex justify-between p-4 text-sm"
                  >
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-xs text-muted-foreground">
                        SKU: {item.product_sku}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Qty: {item.quantity} ×{" "}
                        {formatPriceCompact(Number(item.unit_price))}
                      </p>
                    </div>
                    <p className="font-medium">
                      {formatPriceCompact(Number(item.total_price))}
                    </p>
                  </div>
                )
              )}
            </div>
            <div className="p-4 border-t border-border space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPriceCompact(Number(order.subtotal))}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span>
                    -{formatPriceCompact(Number(order.discount_amount))}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {Number(order.shipping_amount) === 0
                    ? "Free"
                    : formatPriceCompact(Number(order.shipping_amount))}
                </span>
              </div>
              <div className="flex justify-between font-medium text-base pt-2 border-t border-border">
                <span>Total</span>
                <span>{formatPriceCompact(Number(order.total_amount))}</span>
              </div>
            </div>
          </div>

          {/* Status Update */}
          <div className="bg-white border border-border p-6">
            <h2 className="text-xs font-medium uppercase tracking-widest mb-4">
              Update Status
            </h2>
            <OrderStatusForm
              orderId={order.id}
              currentStatus={order.status}
              courierName={order.courier_name || ""}
              trackingNumber={order.tracking_number || ""}
              adminNotes={order.admin_notes || ""}
            />
          </div>
        </div>

        {/* Customer & Shipping */}
        <div className="space-y-6">
          <div className="bg-white border border-border p-5">
            <h2 className="text-xs font-medium uppercase tracking-widest mb-4">
              Customer
            </h2>
            <div className="space-y-2 text-sm">
              <p className="font-medium">{order.customer_name}</p>
              <p className="text-muted-foreground">{order.customer_email}</p>
              <p className="text-muted-foreground">{order.customer_phone}</p>
            </div>
          </div>

          <div className="bg-white border border-border p-5">
            <h2 className="text-xs font-medium uppercase tracking-widest mb-4">
              Shipping Address
            </h2>
            <div className="text-sm space-y-1">
              <p>{order.shipping_address_line1}</p>
              {order.shipping_address_line2 && (
                <p>{order.shipping_address_line2}</p>
              )}
              <p>
                {order.shipping_city}
                {order.shipping_postal_code
                  ? `, ${order.shipping_postal_code}`
                  : ""}
              </p>
              <p>{order.shipping_province}</p>
            </div>
          </div>

          <div className="bg-white border border-border p-5">
            <h2 className="text-xs font-medium uppercase tracking-widest mb-4">
              Payment
            </h2>
            <div className="text-sm space-y-1">
              <p className="capitalize">
                Method: <span className="font-medium">{order.payment_method}</span>
              </p>
              <p className="capitalize">
                Status:{" "}
                <span className="font-medium">{order.payment_status}</span>
              </p>
            </div>
          </div>

          {order.notes && (
            <div className="bg-white border border-border p-5">
              <h2 className="text-xs font-medium uppercase tracking-widest mb-4">
                Customer Notes
              </h2>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
