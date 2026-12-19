import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPriceCompact } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  packed: "bg-purple-100 text-purple-800",
  shipped: "bg-cyan-100 text-cyan-800",
  out_for_delivery: "bg-teal-100 text-teal-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  return_requested: "bg-orange-100 text-orange-800",
  returned: "bg-gray-100 text-gray-800",
  refunded: "bg-gray-100 text-gray-600",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const limit = 20;
  const from = (page - 1) * limit;

  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, total_amount, status, payment_method, payment_status, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (params.status) {
    query = query.eq("status", params.status);
  }
  if (params.q) {
    query = query.or(
      `order_number.ilike.%${params.q}%,customer_name.ilike.%${params.q}%,customer_email.ilike.%${params.q}%`
    );
  }

  const { data: orders, count } = await query;
  const totalPages = Math.ceil((count || 0) / limit);

  const statuses = [
    "pending",
    "confirmed",
    "processing",
    "packed",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-brand-black">
          Orders
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {count || 0} orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Link
          href="/admin/orders"
          className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
            !params.status
              ? "bg-brand-black text-white border-brand-black"
              : "border-border hover:border-brand-black"
          }`}
        >
          All
        </Link>
        {statuses.map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
              params.status === s
                ? "bg-brand-black text-white border-brand-black"
                : "border-border hover:border-brand-black"
            }`}
          >
            {s.replace(/_/g, " ")}
          </Link>
        ))}
      </div>

      <div className="bg-white border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Order
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Customer
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Total
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Payment
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Status
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(orders || []).length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  No orders found
                </td>
              </tr>
            ) : (
              orders?.map((order) => (
                <tr key={order.id} className="hover:bg-brand-cream/30">
                  <td className="p-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-brand-black hover:text-brand-gold"
                    >
                      {order.order_number}
                    </Link>
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.customer_email}
                    </p>
                  </td>
                  <td className="p-4 font-medium">
                    {formatPriceCompact(Number(order.total_amount))}
                  </td>
                  <td className="p-4">
                    <span className="capitalize text-xs">
                      {order.payment_method}
                    </span>
                    <span className="block text-[10px] text-muted-foreground capitalize">
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium ${
                        STATUS_COLORS[order.status] || "bg-gray-100"
                      }`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="p-4 text-muted-foreground text-xs">
                    {new Date(order.created_at).toLocaleDateString("en-PK", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <Link
              key={i}
              href={`/admin/orders?page=${i + 1}${
                params.status ? `&status=${params.status}` : ""
              }`}
              className={`flex h-9 w-9 items-center justify-center text-sm ${
                page === i + 1
                  ? "bg-brand-black text-white"
                  : "border border-border hover:border-brand-black"
              }`}
            >
              {i + 1}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
