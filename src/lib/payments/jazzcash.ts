/**
 * JazzCash Payment Adapter
 *
 * Setup required:
 * 1. Register merchant account at https://www.jazzcash.com.pk/
 * 2. Obtain Merchant ID, Password, Integrity Salt
 * 3. Set env vars: JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT
 * 4. Set JAZZCASH_IS_SANDBOX=true for testing
 *
 * Official docs: JazzCash Merchant Portal → Integration Guides
 */

import type { PaymentProvider, PaymentInitRequest, PaymentInitResult, PaymentVerifyResult } from "./types";
import crypto from "crypto";

function isConfigured(): boolean {
  return !!(
    process.env.JAZZCASH_MERCHANT_ID &&
    process.env.JAZZCASH_PASSWORD &&
    process.env.JAZZCASH_INTEGRITY_SALT
  );
}

export const jazzcashProvider: PaymentProvider = {
  id: "jazzcash",
  name: "JazzCash",

  async initiate(req: PaymentInitRequest): Promise<PaymentInitResult> {
    if (!isConfigured()) {
      return {
        success: false,
        error:
          "JazzCash is not configured. Set JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, and JAZZCASH_INTEGRITY_SALT environment variables. See README for setup instructions.",
      };
    }

    const isSandbox = process.env.JAZZCASH_IS_SANDBOX !== "false";
    const baseUrl = isSandbox
      ? "https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform"
      : "https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform";

    const txnRef = `JC${Date.now()}`;
    const amount = Math.round(req.amount * 100); // paisa
    const txnDateTime = new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 14);
    const expiry = new Date(Date.now() + 3600000)
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 14);

    const formData: Record<string, string> = {
      pp_Version: "1.1",
      pp_TxnType: "MWALLET",
      pp_Language: "EN",
      pp_MerchantID: process.env.JAZZCASH_MERCHANT_ID!,
      pp_Password: process.env.JAZZCASH_PASSWORD!,
      pp_TxnRefNo: txnRef,
      pp_Amount: String(amount),
      pp_TxnCurrency: "PKR",
      pp_TxnDateTime: txnDateTime,
      pp_BillReference: req.orderNumber,
      pp_Description: `Order ${req.orderNumber}`,
      pp_TxnExpiryDateTime: expiry,
      pp_ReturnURL: req.returnUrl,
      pp_MobileNumber: req.customerPhone.replace(/\D/g, "").slice(-11),
    };

    // Integrity hash (simplified — follow official JazzCash docs for exact field order)
    const salt = process.env.JAZZCASH_INTEGRITY_SALT!;
    const hashString = [
      salt,
      formData.pp_Amount,
      formData.pp_BillReference,
      formData.pp_Description,
      formData.pp_Language,
      formData.pp_MerchantID,
      formData.pp_Password,
      formData.pp_ReturnURL,
      formData.pp_TxnCurrency,
      formData.pp_TxnDateTime,
      formData.pp_TxnExpiryDateTime,
      formData.pp_TxnRefNo,
      formData.pp_TxnType,
      formData.pp_Version,
    ].join("&");

    formData.pp_SecureHash = crypto
      .createHmac("sha256", salt)
      .update(hashString)
      .digest("hex")
      .toUpperCase();

    return {
      success: true,
      redirectUrl: baseUrl,
      formData,
      transactionRef: txnRef,
    };
  },

  async verify(payload: unknown): Promise<PaymentVerifyResult> {
    if (!isConfigured()) {
      return { success: false, status: "failed", error: "JazzCash not configured" };
    }

    const data = payload as Record<string, string>;
    const responseCode = data.pp_ResponseCode;

    if (responseCode === "000") {
      return {
        success: true,
        status: "completed",
        transactionRef: data.pp_TxnRefNo,
        amount: data.pp_Amount ? Number(data.pp_Amount) / 100 : undefined,
        raw: data,
      };
    }

    return {
      success: false,
      status: "failed",
      transactionRef: data.pp_TxnRefNo,
      error: data.pp_ResponseMessage || "Payment failed",
      raw: data,
    };
  },
};
