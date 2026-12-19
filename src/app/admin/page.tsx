import { createClient } from "@/lib/supabase/server";
import { formatPriceCompact } from "@/lib/utils";
import Link from "next/link";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch stats in parallel
  const [
    { count: productCount },
    { count: orderCount },
    { count: customerCount },
    { data: recentOrders },
    { data: lowStock },
    { data: revenueData },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "customer"),
    supabase
      .from("orders")
      .select("id, order_number, customer_name, total_amount, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("id, name, stock_quantity, low_stock_threshold")
      .eq("is_active", true)
      .lte("stock_quantity", 5)
      .order("stock_quantity")
      .limit(5),
    supabase
      .from("orders")
      .select("total_amount")
      .in("status", [
        "confirmed",
        "processing",
        "packed",
        "shipped",
        "out_for_delivery",
        "delivered",
      ]),
  ]);

  const totalRevenue = (revenueData || []).reduce(
    (sum, o) => sum + Number(o.total_amount),
    0
  );

  const stats = [
    {
      label: "Total Revenue",
      value: formatPriceCompact(totalRevenue),
      href: "/admin/orders",
    },
    {
      label: "Orders",
      value: String(orderCount || 0),
      href: "/admin/orders",
    },
    {
      label: "Products",
      value: String(productCount || 0),
      href: "/admin/products",
    },
    {
      label: "Customers",
      value: String(customerCount || 0),
      href: "/admin/customers",
    },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl font-medium text-brand-black mb-8">
        Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-10">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-white border border-border p-6 hover:border-brand-black transition-colors"
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
              {stat.label}
            </p>
            <p className="text-2xl font-medium text-brand-black">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="bg-white border border-border">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-sm font-medium uppercase tracking-widest">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-brand-gold hover:text-brand-black"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-border">
            {(recentOrders || []).length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">No orders yet</p>
            ) : (
              recentOrders?.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between p-4 hover:bg-brand-cream/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{order.order_number}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.customer_name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {formatPriceCompact(Number(order.total_amount))}
                    </p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {order.status.replace(/_/g, " ")}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white border border-border">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-sm font-medium uppercase tracking-widest">
              Low Stock
            </h2>
            <Link
              href="/admin/products"
              className="text-xs text-brand-gold hover:text-brand-black"
            >
              Manage
            </Link>
          </div>
          <div className="divide-y divide-border">
            {(lowStock || []).length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">
                All products well stocked
              </p>
            ) : (
              lowStock?.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-4"
                >
                  <p className="text-sm font-medium">{product.name}</p>
                  <span
                    className={`text-xs font-medium ${
                      product.stock_quantity === 0
                        ? "text-red-600"
                        : "text-amber-600"
                    }`}
                  >
                    {product.stock_quantity} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
