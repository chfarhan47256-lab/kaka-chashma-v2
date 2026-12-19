import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPriceCompact } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plus, Pencil } from "lucide-react";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const limit = 20;
  const from = (page - 1) * limit;

  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select(
      `
      id, name, slug, sku, regular_price, sale_price, stock_quantity,
      is_active, is_featured, is_new_arrival, created_at,
      category:product_categories(name)
    `,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (params.q) {
    query = query.or(
      `name.ilike.%${params.q}%,sku.ilike.%${params.q}%`
    );
  }

  const { data: products, count } = await query;
  const totalPages = Math.ceil((count || 0) / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl font-medium text-brand-black">
            Products
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {count || 0} products
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      {/* Search */}
      <form className="mb-6">
        <input
          type="search"
          name="q"
          defaultValue={params.q}
          placeholder="Search by name or SKU..."
          className="w-full max-w-sm border border-border bg-white px-4 py-2.5 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
        />
      </form>

      <div className="bg-white border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Product
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                SKU
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Category
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Price
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Stock
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Status
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                Flags
              </th>
              <th className="p-4 font-medium text-xs uppercase tracking-wider text-muted-foreground">
                
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(products || []).length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-muted-foreground">
                  No products found.{" "}
                  <Link
                    href="/admin/products/new"
                    className="text-brand-gold hover:underline"
                  >
                    Add your first product
                  </Link>
                </td>
              </tr>
            ) : (
              products?.map((product) => (
                <tr key={product.id} className="hover:bg-brand-cream/30">
                  <td className="p-4">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium text-brand-black hover:text-brand-gold"
                    >
                      {product.name}
                    </Link>
                  </td>
                  <td className="p-4 text-muted-foreground">{product.sku}</td>
                  <td className="p-4 text-muted-foreground">
                    {(product.category as { name: string } | null)?.name?.replace(
                      " Sunglasses",
                      ""
                    ) || "—"}
                  </td>
                  <td className="p-4">
                    {product.sale_price ? (
                      <span>
                        {formatPriceCompact(Number(product.sale_price))}
                        <span className="ml-1 text-xs text-muted-foreground line-through">
                          {formatPriceCompact(Number(product.regular_price))}
                        </span>
                      </span>
                    ) : (
                      formatPriceCompact(Number(product.regular_price))
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={
                        product.stock_quantity === 0
                          ? "text-red-600 font-medium"
                          : product.stock_quantity <= 5
                            ? "text-amber-600 font-medium"
                            : ""
                      }
                    >
                      {product.stock_quantity}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium ${
                        product.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {product.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      {product.is_featured && (
                        <span className="px-1.5 py-0.5 text-[10px] bg-brand-gold/20 text-brand-black">
                          Featured
                        </span>
                      )}
                      {product.is_new_arrival && (
                        <span className="px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-800">
                          New
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-muted-foreground hover:text-brand-black"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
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
              href={`/admin/products?page=${i + 1}${params.q ? `&q=${params.q}` : ""}`}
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
