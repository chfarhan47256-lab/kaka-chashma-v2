import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export const metadata = { title: "Return & Refund Policy" };

export default function ReturnPolicyPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Return & Refund Policy</h1>
          </div>
        </div>
        <div className="container-custom py-12 md:py-16 max-w-3xl prose prose-sm text-brand-muted">
          <h2 className="font-serif text-xl text-brand-black">Return Window</h2>
          <p>You may request a return within 7 days of delivery for eligible products.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Eligibility</h2>
          <ul>
            <li>Product must be unused and in original packaging</li>
            <li>All tags and protective films must be intact</li>
            <li>Proof of purchase (order number) required</li>
          </ul>
          <h2 className="font-serif text-xl text-brand-black mt-8">Non-Returnable</h2>
          <ul>
            <li>Products with signs of wear or damage caused by the customer</li>
            <li>Items purchased during final sale (if marked)</li>
          </ul>
          <h2 className="font-serif text-xl text-brand-black mt-8">Refund Process</h2>
          <p>Once we receive and inspect the returned item, refunds will be processed within 7–14 business days. COD orders will be refunded via bank transfer. Online payments will be refunded to the original payment method.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">How to Request a Return</h2>
          <p>Contact us at hello@kakachashma.com with your order number, reason for return, and product details. Our team will guide you through the process.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
