import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase
      .from("product_categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
  ]);

  if (!product) notFound();

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="text-xs text-muted-foreground hover:text-brand-black"
        >
          ← Back to Products
        </Link>
        <h1 className="font-serif text-2xl font-medium text-brand-black mt-2">
          Edit Product
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{product.name}</p>
      </div>
      <ProductForm
        categories={categories || []}
        mode="edit"
        initialData={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description || "",
          short_description: product.short_description || "",
          sku: product.sku,
          category_id: product.category_id || "",
          regular_price: String(product.regular_price),
          sale_price: product.sale_price ? String(product.sale_price) : "",
          stock_quantity: String(product.stock_quantity),
          low_stock_threshold: String(product.low_stock_threshold),
          is_active: product.is_active,
          is_featured: product.is_featured,
          is_new_arrival: product.is_new_arrival,
          colors: (product.colors || []).join(", "),
          specifications: JSON.stringify(product.specifications || {}, null, 2),
        }}
      />
    </div>
  );
}
