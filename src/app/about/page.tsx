import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";

export const metadata = {
  title: "About Us",
  description:
    "Learn about KAKA CHASHMA — premium eyewear crafted for those who see the world differently.",
};

export default function AboutPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-16 md:py-24 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
              Our Story
            </p>
            <h1 className="heading-display text-brand-black">
              About KAKA CHASHMA
            </h1>
          </div>
        </div>

        <div className="container-custom py-16 md:py-24">
          <div className="max-w-3xl mx-auto space-y-8 text-brand-muted leading-relaxed">
            <p className="text-lg text-brand-dark">
              KAKA CHASHMA was founded with a clear vision: to bring premium,
              thoughtfully designed sunglasses to Pakistan — without
              compromising on quality or style.
            </p>
            <p>
              We believe eyewear is more than a practical necessity. The right
              pair of sunglasses can define an outfit, protect your eyes, and
              express your personality. That&apos;s why every frame in our
              collection is carefully selected for craftsmanship, comfort, and
              timeless appeal.
            </p>
            <p>
              From classic aviators inspired by aviation heritage to modern
              geometric silhouettes, our collections cover the full spectrum of
              contemporary style. We source high-quality materials and work with
              trusted manufacturers to ensure every product meets our standards.
            </p>
            <p>
              Based in Pakistan, we deliver across the country with care. Our
              commitment extends beyond the product — to excellent customer
              service, transparent policies, and a shopping experience that
              feels as refined as the eyewear itself.
            </p>
            <p className="font-medium text-brand-black">
              See the world differently. Welcome to KAKA CHASHMA.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
