import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export const metadata = { title: "FAQ" };

const faqs = [
  { q: "What payment methods do you accept?", a: "We accept Cash on Delivery (COD), JazzCash, Easypaisa, and credit/debit cards." },
  { q: "How long does delivery take?", a: "Major cities: 2–4 business days. Other areas: 3–7 business days. Remote areas may take up to 10 days." },
  { q: "Is shipping free?", a: "Yes, free shipping on all orders over Rs. 5,000. Standard delivery is Rs. 250 otherwise." },
  { q: "Can I return a product?", a: "Yes, within 7 days of delivery if the product is unused and in original packaging. See our Return Policy for details." },
  { q: "Do your sunglasses have UV protection?", a: "Yes, all our sunglasses feature UV400 protection." },
  { q: "How do I track my order?", a: "Use the Track Order page with your order number and email. Registered customers can also view orders in My Account." },
  { q: "Can I cancel my order?", a: "Orders can be cancelled before they are shipped. Contact us as soon as possible with your order number." },
  { q: "Do you ship internationally?", a: "Currently we only deliver within Pakistan." },
];

export default function FAQPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <h1 className="heading-section text-brand-black">Frequently Asked Questions</h1>
          </div>
        </div>
        <div className="container-custom py-12 md:py-16 max-w-3xl">
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-border pb-6">
                <h2 className="text-sm font-medium text-brand-black mb-2">{faq.q}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
