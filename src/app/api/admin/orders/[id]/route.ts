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

const VALID_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
  "refunded",
];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error || !auth.supabase) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;

  try {
    const body = await req.json();

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body.status) updates.status = body.status;
    if (body.courier_name !== undefined) updates.courier_name = body.courier_name;
    if (body.tracking_number !== undefined)
      updates.tracking_number = body.tracking_number;
    if (body.admin_notes !== undefined) updates.admin_notes = body.admin_notes;

    // Auto-set timestamps
    if (body.status === "shipped") {
      updates.shipped_at = new Date().toISOString();
    }
    if (body.status === "delivered") {
      updates.delivered_at = new Date().toISOString();
    }

    // Restore stock on cancel
    if (body.status === "cancelled") {
      const { data: order } = await auth.supabase
        .from("orders")
        .select("status, items:order_items(product_id, quantity)")
        .eq("id", id)
        .single();

      if (
        order &&
        order.status !== "cancelled" &&
        ["pending", "confirmed"].includes(order.status)
      ) {
        for (const item of order.items || []) {
          if (item.product_id) {
            const { data: product } = await auth.supabase
              .from("products")
              .select("stock_quantity")
              .eq("id", item.product_id)
              .single();
            if (product) {
              await auth.supabase
                .from("products")
                .update({
                  stock_quantity: product.stock_quantity + item.quantity,
                })
                .eq("id", item.product_id);
            }
          }
        }
      }
    }

    const { data, error } = await auth.supabase
      .from("orders")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
    }

    // TODO: Send status update email via Resend

    return NextResponse.json({ order: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
