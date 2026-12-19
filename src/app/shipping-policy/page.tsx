import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export const metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Shipping Policy</h1>
          </div>
        </div>
        <div className="container-custom py-12 md:py-16 max-w-3xl prose prose-sm text-brand-muted">
          <h2 className="font-serif text-xl text-brand-black">Delivery Areas</h2>
          <p>We deliver across Pakistan including major cities and remote areas. Delivery times may vary by location.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Delivery Charges</h2>
          <ul>
            <li>Standard delivery: Rs. 250</li>
            <li>Free shipping on orders over Rs. 5,000</li>
          </ul>
          <h2 className="font-serif text-xl text-brand-black mt-8">Delivery Timeframes</h2>
          <ul>
            <li>Major cities (Lahore, Karachi, Islamabad): 2–4 business days</li>
            <li>Other cities: 3–7 business days</li>
            <li>Remote areas: 5–10 business days</li>
          </ul>
          <h2 className="font-serif text-xl text-brand-black mt-8">Order Tracking</h2>
          <p>Once your order is shipped, you will receive a tracking number via email/SMS. You can also track your order on our website using your order number and email.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Cash on Delivery</h2>
          <p>COD is available across Pakistan. Please have the exact amount ready for the courier.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
