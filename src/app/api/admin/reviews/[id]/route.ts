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

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.error || !auth.supabase) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  try {
    const body = await req.json();
    const { data, error } = await auth.supabase.from("reviews").update({ is_approved: body.is_approved }).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: "Failed" }, { status: 500 });

    // Recalculate product average rating
    if (data) {
      const { data: stats } = await auth.supabase
        .from("reviews")
        .select("rating")
        .eq("product_id", data.product_id)
        .eq("is_approved", true);
      if (stats) {
        const avg = stats.length ? stats.reduce((s, r) => s + r.rating, 0) / stats.length : 0;
        await auth.supabase.from("products").update({
          average_rating: Math.round(avg * 100) / 100,
          review_count: stats.length,
        }).eq("id", data.product_id);
      }
    }

    return NextResponse.json({ review: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.error || !auth.supabase) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const { error } = await auth.supabase.from("reviews").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Failed" }, { status: 500 });
  return NextResponse.json({ success: true });
}
