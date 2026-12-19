export type PaymentProviderId = "cod" | "jazzcash" | "easypaisa" | "card";

export interface PaymentInitRequest {
  orderId: string;
  orderNumber: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface PaymentInitResult {
  success: boolean;
  redirectUrl?: string;
  formData?: Record<string, string>;
  transactionRef?: string;
  message?: string;
  error?: string;
}

export interface PaymentVerifyResult {
  success: boolean;
  transactionRef?: string;
  amount?: number;
  status: "completed" | "failed" | "pending";
  raw?: unknown;
  error?: string;
}

export interface PaymentProvider {
  id: PaymentProviderId;
  name: string;
  initiate(req: PaymentInitRequest): Promise<PaymentInitResult>;
  verify(payload: unknown): Promise<PaymentVerifyResult>;
}
