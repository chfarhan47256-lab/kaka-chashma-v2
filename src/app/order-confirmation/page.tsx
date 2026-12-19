import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

interface Props {
  searchParams: Promise<{ order?: string; payment?: string }>;
}

export default async function OrderConfirmationPage({ searchParams }: Props) {
  const params = await searchParams;
  const orderNumber = params.order || "—";
  const paymentMethod = params.payment;

  return (
    <>
      <Header />
      <main className="min-h-[70vh] bg-white">
        <div className="container-custom py-20 md:py-28">
          <div className="max-w-lg mx-auto text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-green-600 mb-6" />
            <h1 className="font-serif text-3xl font-medium text-brand-black mb-3">
              Thank You for Your Order
            </h1>
            <p className="text-muted-foreground mb-2">
              Your order has been placed successfully.
            </p>
            <p className="text-lg font-medium text-brand-black mb-8">
              Order Number:{" "}
              <span className="text-brand-gold">{orderNumber}</span>
            </p>

            {paymentMethod && paymentMethod !== "cod" && (
              <div className="bg-brand-cream border border-border p-6 mb-8 text-left">
                <p className="text-sm font-medium text-brand-black mb-2">
                  Payment Instructions
                </p>
                <p className="text-sm text-muted-foreground">
                  {paymentMethod === "jazzcash" &&
                    "Please complete your JazzCash payment. You will receive payment instructions via SMS/email shortly. Your order will be confirmed once payment is verified."}
                  {paymentMethod === "easypaisa" &&
                    "Please complete your Easypaisa payment. You will receive payment instructions via SMS/email shortly. Your order will be confirmed once payment is verified."}
                  {paymentMethod === "card" &&
                    "You will be redirected to complete card payment. If you were not redirected, please contact support with your order number."}
                </p>
              </div>
            )}

            {(!paymentMethod || paymentMethod === "cod") && (
              <p className="text-sm text-muted-foreground mb-8">
                We&apos;ve sent a confirmation email with your order details.
                You will pay cash when your order is delivered.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link href={`/track-order?order=${orderNumber}`}>
                  Track Order
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/shop">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
