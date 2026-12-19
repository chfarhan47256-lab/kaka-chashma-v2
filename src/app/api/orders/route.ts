import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { generateOrderNumber } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customer,
      items,
      paymentMethod,
      subtotal,
      shippingAmount,
      totalAmount,
      couponCode,
    } = body;

    // Validate required fields
    if (
      !customer?.fullName ||
      !customer?.email ||
      !customer?.phone ||
      !customer?.addressLine1 ||
      !customer?.city ||
      !customer?.province ||
      !items?.length ||
      !paymentMethod
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate payment method
    const allowedMethods = ["cod", "jazzcash", "easypaisa", "card"];
    if (!allowedMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Invalid payment method" },
        { status: 400 }
      );
    }

    // Use service client for order creation to bypass RLS for guests
    const supabase = createServiceClient();
    const userClient = await createClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();

    // Server-side price recalculation for security
    // Fetch current product prices from DB
    const productIds = items.map(
      (i: { productId: string }) => i.productId
    );
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, sku, regular_price, sale_price, stock_quantity")
      .in("id", productIds)
      .eq("is_active", true);

    if (productsError || !products) {
      return NextResponse.json(
        { error: "Unable to verify products" },
        { status: 500 }
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    // Recalculate totals and check stock
    let serverSubtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.name}` },
          { status: 400 }
        );
      }
      if (product.stock_quantity < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`,
          },
          { status: 400 }
        );
      }

      const unitPrice = product.sale_price ?? product.regular_price;
      const lineTotal = unitPrice * item.quantity;
      serverSubtotal += lineTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        product_image: item.image || null,
        color: item.color || null,
        quantity: item.quantity,
        unit_price: unitPrice,
        total_price: lineTotal,
      });
    }

    // Shipping (simple rule for now)
    const serverShipping = serverSubtotal >= 5000 ? 0 : 250;
    const serverTotal = serverSubtotal + serverShipping;

    // Generate order number
    const orderNumber = generateOrderNumber();

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user?.id || null,
        guest_email: user ? null : customer.email,
        guest_phone: user ? null : customer.phone,
        status: paymentMethod === "cod" ? "confirmed" : "pending",
        customer_name: customer.fullName,
        customer_email: customer.email,
        customer_phone: customer.phone,
        shipping_address_line1: customer.addressLine1,
        shipping_address_line2: customer.addressLine2 || null,
        shipping_city: customer.city,
        shipping_province: customer.province,
        shipping_postal_code: customer.postalCode || null,
        subtotal: serverSubtotal,
        discount_amount: 0,
        shipping_amount: serverShipping,
        total_amount: serverTotal,
        coupon_code: couponCode || null,
        payment_method: paymentMethod,
        payment_status: paymentMethod === "cod" ? "pending" : "pending",
        notes: customer.notes || null,
      })
      .select()
      .single();

    if (orderError || !order) {
      console.error("Order creation error:", orderError);
      return NextResponse.json(
        { error: "Failed to create order" },
        { status: 500 }
      );
    }

    // Insert order items
    const itemsWithOrderId = orderItems.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(itemsWithOrderId);

    if (itemsError) {
      console.error("Order items error:", itemsError);
      // Attempt to clean up the order
      await supabase.from("orders").delete().eq("id", order.id);
      return NextResponse.json(
        { error: "Failed to create order items" },
        { status: 500 }
      );
    }

    // Decrement stock (using a simple update; production should use a transaction/RPC)
    for (const item of items) {
      const product = productMap.get(item.productId)!;
      await supabase
        .from("products")
        .update({
          stock_quantity: product.stock_quantity - item.quantity,
        })
        .eq("id", item.productId);
    }

    // Create payment record
    await supabase.from("payments").insert({
      order_id: order.id,
      payment_method: paymentMethod,
      amount: serverTotal,
      status: "pending",
    });

    // Send transactional emails (no-op if Resend not configured)
    try {
      const { sendOrderConfirmationEmail, sendAdminNewOrderEmail } = await import("@/lib/email");
      await Promise.all([
        sendOrderConfirmationEmail({
          to: customer.email,
          orderNumber: order.order_number,
          customerName: customer.fullName,
          total: serverTotal,
          items: orderItems.map((i) => ({
            name: i.product_name,
            quantity: i.quantity,
            price: i.total_price,
          })),
        }),
        sendAdminNewOrderEmail({
          orderNumber: order.order_number,
          customerName: customer.fullName,
          total: serverTotal,
        }),
      ]);
    } catch (emailErr) {
      console.error("Email send error (non-fatal):", emailErr);
    }

    return NextResponse.json({
      success: true,
      orderNumber: order.order_number,
      orderId: order.id,
      total: serverTotal,
      paymentMethod,
    });
  } catch (err) {
    console.error("Order API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
