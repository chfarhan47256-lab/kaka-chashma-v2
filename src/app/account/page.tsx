import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { formatPriceCompact } from "@/lib/utils";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single(),
    supabase
      .from("orders")
      .select(
        "id, order_number, status, total_amount, payment_method, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">My Account</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {profile?.full_name || user.email}
            </p>
          </div>
        </div>

        <div className="container-custom py-12 md:py-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Sidebar */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
                Account
              </p>
              <Link
                href="/account"
                className="block text-sm font-medium text-brand-black"
              >
                Overview
              </Link>
              <Link
                href="/account#orders"
                className="block text-sm text-muted-foreground hover:text-brand-black"
              >
                Orders
              </Link>
              <Link
                href="/wishlist"
                className="block text-sm text-muted-foreground hover:text-brand-black"
              >
                Wishlist
              </Link>
              {profile?.role === "admin" && (
                <Link
                  href="/admin"
                  className="block text-sm text-brand-gold hover:text-brand-black mt-4"
                >
                  Admin Dashboard →
                </Link>
              )}
              <form action="/api/auth/signout" method="POST" className="pt-4">
                <button
                  type="submit"
                  className="text-sm text-muted-foreground hover:text-red-600"
                >
                  Sign Out
                </button>
              </form>
            </div>

            {/* Content */}
            <div className="lg:col-span-2 space-y-10">
              {/* Profile */}
              <section>
                <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
                  Profile
                </h2>
                <div className="bg-brand-cream/50 border border-border p-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Name</span>
                    <span className="font-medium">
                      {profile?.full_name || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-medium">{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone</span>
                    <span className="font-medium">
                      {profile?.phone || "—"}
                    </span>
                  </div>
                </div>
              </section>

              {/* Orders */}
              <section id="orders">
                <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
                  Recent Orders
                </h2>
                {(orders || []).length === 0 ? (
                  <div className="border border-border p-8 text-center">
                    <p className="text-sm text-muted-foreground mb-4">
                      You haven&apos;t placed any orders yet.
                    </p>
                    <Link
                      href="/shop"
                      className="text-sm font-medium text-brand-gold hover:text-brand-black"
                    >
                      Start Shopping →
                    </Link>
                  </div>
                ) : (
                  <div className="border border-border divide-y divide-border">
                    {orders?.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {order.order_number}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString(
                              "en-PK",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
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
                        <Link
                          href={`/track-order?order=${order.order_number}&email=${user.email}`}
                          className="text-xs font-medium uppercase tracking-wider text-brand-gold hover:text-brand-black"
                        >
                          Track
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
