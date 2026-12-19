import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

    const body = await req.json();
    if (!body.productId || !body.rating || body.rating < 1 || body.rating > 5) {
      return NextResponse.json({ error: "Product and rating (1-5) required" }, { status: 400 });
    }

    // Check verified purchase
    const { data: purchase } = await supabase
      .from("order_items")
      .select("id, order:orders!inner(user_id, status)")
      .eq("product_id", body.productId)
      .eq("order.user_id", user.id)
      .in("order.status", ["delivered", "shipped", "out_for_delivery"])
      .limit(1);

    const isVerified = !!(purchase && purchase.length > 0);

    const { data, error } = await supabase.from("reviews").insert({
      product_id: body.productId,
      user_id: user.id,
      rating: body.rating,
      title: body.title || null,
      content: body.content || null,
      is_verified_purchase: isVerified,
      is_approved: false, // requires moderation
    }).select().single();

    if (error) {
      if (error.code === "23505") return NextResponse.json({ error: "You already reviewed this product" }, { status: 409 });
      return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
    }

    return NextResponse.json({ review: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
