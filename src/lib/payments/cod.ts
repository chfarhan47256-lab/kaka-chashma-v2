import type { PaymentProvider, PaymentInitRequest, PaymentInitResult, PaymentVerifyResult } from "./types";

export const codProvider: PaymentProvider = {
  id: "cod",
  name: "Cash on Delivery",
  async initiate(req: PaymentInitRequest): Promise<PaymentInitResult> {
    return {
      success: true,
      transactionRef: `COD-${req.orderNumber}`,
      message: "Order placed. Pay cash on delivery.",
    };
  },
  async verify(): Promise<PaymentVerifyResult> {
    return { success: true, status: "pending" };
  },
};
