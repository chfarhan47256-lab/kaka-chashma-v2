import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized", status: 401 as const, supabase: null };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "admin") return { error: "Forbidden", status: 403 as const, supabase: null };
  return { error: null, status: 200 as const, supabase };
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error || !auth.supabase) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();
    if (!body.code || !body.discount_type || body.discount_value == null) {
      return NextResponse.json({ error: "Code, type, and value required" }, { status: 400 });
    }
    const { data, error } = await auth.supabase.from("coupons").insert({
      code: body.code.toUpperCase().trim(),
      description: body.description,
      discount_type: body.discount_type,
      discount_value: body.discount_value,
      minimum_purchase: body.minimum_purchase ?? 0,
      max_uses: body.max_uses,
      expires_at: body.expires_at,
      is_active: true,
    }).select().single();

    if (error) {
      if (error.code === "23505") return NextResponse.json({ error: "Coupon code already exists" }, { status: 409 });
      return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 });
    }
    return NextResponse.json({ coupon: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
