import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Privacy Policy</h1>
          </div>
        </div>
        <div className="container-custom py-12 md:py-16 max-w-3xl prose prose-sm text-brand-muted">
          <p>Last updated: December 2026</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Information We Collect</h2>
          <p>We collect information you provide when placing an order, creating an account, or contacting us — including name, email, phone, shipping address, and payment details (processed securely by payment providers; we do not store card numbers).</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">How We Use Your Information</h2>
          <ul>
            <li>Process and fulfil orders</li>
            <li>Communicate order status and support</li>
            <li>Improve our website and services</li>
            <li>Send promotional emails (only with your consent)</li>
          </ul>
          <h2 className="font-serif text-xl text-brand-black mt-8">Data Security</h2>
          <p>We use industry-standard security measures including encrypted connections (HTTPS) and secure authentication. Payment processing is handled by certified payment providers.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Your Rights</h2>
          <p>You may request access to, correction of, or deletion of your personal data by contacting hello@kakachashma.com.</p>
          <h2 className="font-serif text-xl text-brand-black mt-8">Contact</h2>
          <p>For privacy-related questions: hello@kakachashma.com</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
