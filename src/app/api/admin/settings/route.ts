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

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error || !auth.supabase) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();
    const settings = [
      { key: "store_name", value: JSON.stringify(body.storeName) },
      { key: "contact_email", value: JSON.stringify(body.contactEmail) },
      { key: "contact_phone", value: JSON.stringify(body.contactPhone) },
      {
        key: "announcement_bar",
        value: JSON.stringify({
          enabled: body.announcementEnabled,
          message: body.announcementMessage,
        }),
      },
    ];

    for (const s of settings) {
      await auth.supabase.from("store_settings").upsert(
        { key: s.key, value: s.value, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
    }

    // Update shipping
    const { data: existing } = await auth.supabase.from("shipping_settings").select("id").limit(1).single();
    if (existing) {
      await auth.supabase.from("shipping_settings").update({
        base_charge: parseFloat(body.baseCharge) || 250,
        free_shipping_threshold: parseFloat(body.freeThreshold) || 5000,
      }).eq("id", existing.id);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
