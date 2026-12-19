import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Terms & Conditions</h1>
          </div>
        </div>
        <div className="container-custom py-12 md:py-16 max-w-3xl prose prose-sm text-brand-muted">
          <p>Last updated: December 2026</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Acceptance of Terms</h2>
          <p>By using kakachashma.com and placing orders, you agree to these Terms & Conditions.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Products & Pricing</h2>
          <p>All prices are in Pakistani Rupees (PKR) and include applicable taxes unless stated otherwise. We reserve the right to correct pricing errors and update prices without prior notice.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Orders</h2>
          <p>An order is confirmed when you receive an order confirmation. We reserve the right to cancel orders due to stock unavailability, pricing errors, or suspected fraud.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Intellectual Property</h2>
          <p>All content on this website, including logos, images, and text, is the property of KAKA CHASHMA and may not be used without permission.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Limitation of Liability</h2>
          <p>KAKA CHASHMA is not liable for indirect, incidental, or consequential damages arising from the use of our products or website.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Governing Law</h2>
          <p>These terms are governed by the laws of Pakistan.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
