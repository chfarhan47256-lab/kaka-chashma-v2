/**
 * Easypaisa Payment Adapter
 *
 * Setup required:
 * 1. Register merchant with Easypaisa / Telenor Microfinance Bank
 * 2. Obtain Store ID, Username, Password
 * 3. Set env vars: EASYPAISA_STORE_ID, EASYPAISA_USERNAME, EASYPAISA_PASSWORD
 * 4. Set EASYPAISA_IS_SANDBOX=true for testing
 */

import type { PaymentProvider, PaymentInitRequest, PaymentInitResult, PaymentVerifyResult } from "./types";

function isConfigured(): boolean {
  return !!(
    process.env.EASYPAISA_STORE_ID &&
    process.env.EASYPAISA_USERNAME &&
    process.env.EASYPAISA_PASSWORD
  );
}

export const easypaisaProvider: PaymentProvider = {
  id: "easypaisa",
  name: "Easypaisa",

  async initiate(req: PaymentInitRequest): Promise<PaymentInitResult> {
    if (!isConfigured()) {
      return {
        success: false,
        error:
          "Easypaisa is not configured. Set EASYPAISA_STORE_ID, EASYPAISA_USERNAME, and EASYPAISA_PASSWORD. See README for setup.",
      };
    }

    const isSandbox = process.env.EASYPAISA_IS_SANDBOX !== "false";
    // Sandbox / production endpoints — confirm with official Easypaisa merchant docs
    const baseUrl = isSandbox
      ? "https://easypay.easypaisa.com.pk/easypay/Index.jsf"
      : "https://easypay.easypaisa.com.pk/easypay/Index.jsf";

    const txnRef = `EP${Date.now()}`;

    return {
      success: true,
      redirectUrl: baseUrl,
      formData: {
        storeId: process.env.EASYPAISA_STORE_ID!,
        orderId: req.orderNumber,
        transactionAmount: String(req.amount),
        mobileAccountNo: req.customerPhone,
        emailAddress: req.customerEmail,
        transactionType: "MA", // Mobile Account
        tokenExpiry: "20261231235959",
        bankIdentificationNumber: "",
        encryptedHashRequest: "", // Generate per official docs
      },
      transactionRef: txnRef,
      message: "Redirect customer to Easypaisa payment page",
    };
  },

  async verify(payload: unknown): Promise<PaymentVerifyResult> {
    if (!isConfigured()) {
      return { success: false, status: "failed", error: "Easypaisa not configured" };
    }
    const data = payload as Record<string, string>;
    // Verify response signature per official docs
    if (data.responseCode === "0000" || data.status === "PAID") {
      return {
        success: true,
        status: "completed",
        transactionRef: data.transactionId || data.orderId,
        raw: data,
      };
    }
    return {
      success: false,
      status: "failed",
      error: data.responseMessage || "Payment failed",
      raw: data,
    };
  },
};
