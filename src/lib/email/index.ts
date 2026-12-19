/**
 * Transactional Email Service (Resend)
 *
 * Setup:
 * 1. Create account at https://resend.com
 * 2. Verify your domain
 * 3. Set RESEND_API_KEY and EMAIL_FROM in .env.local
 */

import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const FROM = process.env.EMAIL_FROM || "KAKA CHASHMA <orders@kakachashma.com>";
const ADMIN = process.env.ADMIN_EMAIL || "admin@kakachashma.com";

export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderNumber: string;
  customerName: string;
  total: number;
  items: { name: string; quantity: number; price: number }[];
}) {
  const resend = getResend();
  if (!resend) {
    console.log("[Email] Resend not configured. Would send order confirmation to", params.to);
    return { success: false, error: "Email service not configured" };
  }

  const itemsHtml = params.items
    .map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>Rs. ${i.price.toLocaleString()}</td></tr>`)
    .join("");

  try {
    await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: `Order Confirmed — ${params.orderNumber} | KAKA CHASHMA`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto;">
          <h1 style="font-size: 24px; letter-spacing: 0.1em;">KAKA CHASHMA</h1>
          <p>Dear ${params.customerName},</p>
          <p>Thank you for your order. We've received it and will process it shortly.</p>
          <p><strong>Order Number:</strong> ${params.orderNumber}</p>
          <table style="width:100%; border-collapse: collapse; margin: 20px 0;">
            <thead><tr style="border-bottom: 1px solid #eee;"><th align="left">Item</th><th>Qty</th><th align="right">Price</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <p><strong>Total: Rs. ${params.total.toLocaleString()}</strong></p>
          <p style="color: #666; font-size: 14px;">Track your order at our website using your order number and email.</p>
          <p style="margin-top: 32px; color: #999; font-size: 12px;">SEE THE WORLD DIFFERENTLY.</p>
        </div>
      `,
    });
    return { success: true };
  } catch (err) {
    console.error("[Email] Failed to send order confirmation:", err);
    return { success: false, error: String(err) };
  }
}

export async function sendAdminNewOrderEmail(params: {
  orderNumber: string;
  customerName: string;
  total: number;
}) {
  const resend = getResend();
  if (!resend) {
    console.log("[Email] Would notify admin of new order", params.orderNumber);
    return { success: false };
  }

  try {
    await resend.emails.send({
      from: FROM,
      to: ADMIN,
      subject: `New Order ${params.orderNumber} — Rs. ${params.total.toLocaleString()}`,
      html: `<p>New order <strong>${params.orderNumber}</strong> from ${params.customerName} for Rs. ${params.total.toLocaleString()}.</p>
             <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/admin/orders">View in Admin</a></p>`,
    });
    return { success: true };
  } catch (err) {
    console.error("[Email] Admin notification failed:", err);
    return { success: false };
  }
}

export async function sendOrderStatusEmail(params: {
  to: string;
  orderNumber: string;
  status: string;
  trackingNumber?: string;
  courierName?: string;
}) {
  const resend = getResend();
  if (!resend) {
    console.log("[Email] Would send status update:", params.status, params.orderNumber);
    return { success: false };
  }

  try {
    await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: `Order ${params.orderNumber} — ${params.status.replace(/_/g, " ")}`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto;">
          <h1 style="font-size: 24px; letter-spacing: 0.1em;">KAKA CHASHMA</h1>
          <p>Your order <strong>${params.orderNumber}</strong> status has been updated to <strong>${params.status.replace(/_/g, " ")}</strong>.</p>
          ${params.trackingNumber ? `<p>Tracking: ${params.courierName || ""} ${params.trackingNumber}</p>` : ""}
          <p style="margin-top: 32px; color: #999; font-size: 12px;">SEE THE WORLD DIFFERENTLY.</p>
        </div>
      `,
    });
    return { success: true };
  } catch {
    return { success: false };
  }
}
