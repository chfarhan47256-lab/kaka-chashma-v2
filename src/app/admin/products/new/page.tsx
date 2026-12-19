import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";
import Link from "next/link";

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("product_categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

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
          Add Product
        </h1>
      </div>
      <ProductForm categories={categories || []} mode="create" />
    </div>
  );
}
