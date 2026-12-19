import { createClient } from "@/lib/supabase/server";
import type { Product, ProductCategory } from "@/types";

export async function getCategories(): Promise<ProductCategory[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("product_categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order");

    if (error) {
      console.error("Error fetching categories:", error.message);
      return [];
    }
    return (data as ProductCategory[]) || [];
  } catch (e) {
    console.error("getCategories failed:", e);
    return [];
  }
}

export async function getCategoryBySlug(
  slug: string
): Promise<ProductCategory | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("product_categories")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) return null;
    return data as ProductCategory;
  } catch {
    return null;
  }
}

export interface ProductFilters {
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  newArrival?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "popular" | "rating";
  page?: number;
  limit?: number;
  search?: string;
}

function sortImages<T extends { sort_order?: number }>(images: T[] | null | undefined): T[] {
  return [...(images || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<{ products: Product[]; total: number }> {
  try {
    const supabase = await createClient();
    const {
      categorySlug,
      minPrice,
      maxPrice,
      inStock,
      featured,
      newArrival,
      sort = "newest",
      page = 1,
      limit = 12,
      search,
    } = filters;

    let query = supabase
      .from("products")
      .select(
        `
        *,
        category:product_categories(*),
        images:product_images(*)
      `,
        { count: "exact" }
      )
      .eq("is_active", true);

    if (categorySlug) {
      const { data: category } = await supabase
        .from("product_categories")
        .select("id")
        .eq("slug", categorySlug)
        .maybeSingle();
      if (category) {
        query = query.eq("category_id", category.id);
      } else {
        return { products: [], total: 0 };
      }
    }

    if (minPrice !== undefined) query = query.gte("regular_price", minPrice);
    if (maxPrice !== undefined) query = query.lte("regular_price", maxPrice);
    if (inStock) query = query.gt("stock_quantity", 0);
    if (featured) query = query.eq("is_featured", true);
    if (newArrival) query = query.eq("is_new_arrival", true);
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,description.ilike.%${search}%,sku.ilike.%${search}%`
      );
    }

    switch (sort) {
      case "price-asc":
        query = query.order("regular_price", { ascending: true });
        break;
      case "price-desc":
        query = query.order("regular_price", { ascending: false });
        break;
      case "popular":
        query = query.order("review_count", { ascending: false });
        break;
      case "rating":
        query = query.order("average_rating", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    const from = (page - 1) * limit;
    query = query.range(from, from + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error("Error fetching products:", error.message, error.code, error.details);
      return { products: [], total: 0 };
    }

    const products = ((data as Product[]) || []).map((p) => ({
      ...p,
      images: sortImages(p.images),
    }));

    return { products, total: count || 0 };
  } catch (e) {
    console.error("getProducts failed:", e);
    return { products: [], total: 0 };
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        category:product_categories(*),
        images:product_images(*)
      `
      )
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) return null;

    return {
      ...(data as Product),
      images: sortImages((data as Product).images),
    };
  } catch {
    return null;
  }
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string | null,
  limit = 4
): Promise<Product[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select(`*, images:product_images(*)`)
      .eq("is_active", true)
      .neq("id", productId)
      .limit(limit);

    if (categoryId) query = query.eq("category_id", categoryId);

    const { data } = await query;
    return ((data as Product[]) || []).map((p) => ({
      ...p,
      images: sortImages(p.images),
    }));
  } catch {
    return [];
  }
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const { products } = await getProducts({ featured: true, limit });
  return products;
}

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const { products } = await getProducts({ newArrival: true, limit });
  return products;
}
