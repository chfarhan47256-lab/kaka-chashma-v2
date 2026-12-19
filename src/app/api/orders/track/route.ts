import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("order");
  const email = searchParams.get("email");

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Order number and email are required" },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `
      order_number,
      status,
      customer_name,
      customer_email,
      total_amount,
      payment_method,
      payment_status,
      shipping_city,
      tracking_number,
      courier_name,
      created_at,
      items:order_items(product_name, quantity, unit_price)
    `
    )
    .eq("order_number", orderNumber)
    .ilike("customer_email", email)
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: "Order not found. Please check your order number and email." },
      { status: 404 }
    );
  }

  // Don't expose full email in response
  const { customer_email: _, ...safeOrder } = order;

  return NextResponse.json({ order: safeOrder });
}
