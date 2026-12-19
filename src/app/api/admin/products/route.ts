import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized", status: 401 as const, supabase: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { error: "Forbidden", status: 403 as const, supabase: null };
  }
  return { error: null, status: 200 as const, supabase };
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error || !auth.supabase) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();

    if (!body.name || !body.slug || !body.sku || body.regular_price == null) {
      return NextResponse.json(
        { error: "Name, slug, SKU, and regular price are required" },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("products")
      .insert({
        name: body.name,
        slug: body.slug,
        description: body.description,
        short_description: body.short_description,
        sku: body.sku,
        category_id: body.category_id,
        regular_price: body.regular_price,
        sale_price: body.sale_price,
        stock_quantity: body.stock_quantity ?? 0,
        low_stock_threshold: body.low_stock_threshold ?? 5,
        is_active: body.is_active ?? true,
        is_featured: body.is_featured ?? false,
        is_new_arrival: body.is_new_arrival ?? false,
        colors: body.colors ?? [],
        specifications: body.specifications ?? {},
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "SKU or slug already exists" },
          { status: 409 }
        );
      }
      console.error(error);
      return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
    }

    return NextResponse.json({ product: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
