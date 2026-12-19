import { createClient } from "@/lib/supabase/server";
import { CategoryManager } from "@/components/admin/CategoryManager";

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("product_categories")
    .select("*")
    .order("sort_order");

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-brand-black">
          Categories
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage product categories
        </p>
      </div>
      <CategoryManager initialCategories={categories || []} />
    </div>
  );
}
