import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPriceCompact } from "@/lib/utils";
import { PrintButton } from "@/components/admin/PrintButton";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function InvoicePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select(`*, items:order_items(*)`)
    .eq("id", id)
    .single();

  if (!order) notFound();

  return (
    <div className="min-h-screen bg-white p-8 print:p-0">
      <div className="max-w-3xl mx-auto">
        {/* Print button — hidden when printing */}
        <div className="mb-6 print:hidden flex gap-3">
          <PrintButton />
          <a href={`/admin/orders/${id}`} className="border border-border px-6 py-2 text-sm">
            Back to Order
          </a>
        </div>

        {/* Invoice */}
        <div className="border border-border p-10">
          <div className="flex justify-between items-start mb-10">
            <div>
              <p className="font-display text-2xl tracking-[0.15em] text-brand-black">
                KAKA <span className="font-light">CHASHMA</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">Premium Eyewear</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-brand-gold font-medium">Invoice</p>
              <p className="text-sm font-medium mt-1">{order.order_number}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(order.created_at).toLocaleDateString("en-PK", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-10 text-sm">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Bill To</p>
              <p className="font-medium">{order.customer_name}</p>
              <p className="text-muted-foreground">{order.customer_email}</p>
              <p className="text-muted-foreground">{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Ship To</p>
              <p>{order.shipping_address_line1}</p>
              {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
              <p>
                {order.shipping_city}
                {order.shipping_postal_code ? `, ${order.shipping_postal_code}` : ""}
              </p>
              <p>{order.shipping_province}</p>
            </div>
          </div>

          <table className="w-full text-sm mb-8">
            <thead>
              <tr className="border-b-2 border-brand-black text-left">
                <th className="py-2 text-xs uppercase tracking-wider">Item</th>
                <th className="py-2 text-xs uppercase tracking-wider text-center">Qty</th>
                <th className="py-2 text-xs uppercase tracking-wider text-right">Unit Price</th>
                <th className="py-2 text-xs uppercase tracking-wider text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item: {
                id: string;
                product_name: string;
                product_sku: string;
                color: string | null;
                quantity: number;
                unit_price: number;
                total_price: number;
              }) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="py-3">
                    <p className="font-medium">{item.product_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.product_sku}
                      {item.color ? ` · ${item.color}` : ""}
                    </p>
                  </td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatPriceCompact(Number(item.unit_price))}</td>
                  <td className="py-3 text-right font-medium">{formatPriceCompact(Number(item.total_price))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPriceCompact(Number(order.subtotal))}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span>-{formatPriceCompact(Number(order.discount_amount))}</span>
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
              <div className="flex justify-between border-t border-brand-black pt-2 font-medium text-base">
                <span>Total</span>
                <span>{formatPriceCompact(Number(order.total_amount))}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground pt-1">
                <span>Payment</span>
                <span className="capitalize">
                  {order.payment_method} ({order.payment_status})
                </span>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-border text-center text-xs text-muted-foreground">
            <p>Thank you for shopping with KAKA CHASHMA</p>
            <p className="mt-1">SEE THE WORLD DIFFERENTLY.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
