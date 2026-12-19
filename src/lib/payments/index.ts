import type { PaymentProvider, PaymentProviderId } from "./types";
import { codProvider } from "./cod";
import { jazzcashProvider } from "./jazzcash";
import { easypaisaProvider } from "./easypaisa";

const providers: Record<PaymentProviderId, PaymentProvider> = {
  cod: codProvider,
  jazzcash: jazzcashProvider,
  easypaisa: easypaisaProvider,
  card: {
    id: "card",
    name: "Credit/Debit Card",
    async initiate() {
      return {
        success: false,
        error:
          "Card payment gateway is not configured. Integrate Stripe, PayFast, or your preferred gateway and set PAYMENT_GATEWAY_* env vars.",
      };
    },
    async verify() {
      return { success: false, status: "failed", error: "Not configured" };
    },
  },
};

export function getPaymentProvider(id: PaymentProviderId): PaymentProvider {
  return providers[id] || providers.cod;
}

export * from "./types";
