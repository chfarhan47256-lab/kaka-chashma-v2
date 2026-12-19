import Link from "next/link";

export function BrandStory() {
  return (
    <section className="section-padding bg-brand-cream">
      <div className="container-custom">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20 items-center">
          <div className="relative aspect-[4/5] bg-brand-beige overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-sand to-brand-beige" />
            <div className="absolute inset-8 border border-brand-gold/20" />
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-4">
              Our Story
            </p>
            <h2 className="heading-section text-brand-black mb-6">
              Crafted for Those Who See Differently
            </h2>
            <div className="space-y-4 text-brand-muted leading-relaxed">
              <p>
                KAKA CHASHMA was born from a simple belief: eyewear should be
                more than a necessity—it should be an expression of who you are.
              </p>
              <p>
                Every frame in our collection is carefully selected for quality,
                comfort, and timeless design. From classic aviators to modern
                geometric shapes, we bring you premium sunglasses that stand the
                test of time.
              </p>
              <p>
                Based in Pakistan, we deliver exceptional eyewear to style
                enthusiasts across the country—with the quality and attention to
                detail of an international brand.
              </p>
            </div>
            <div className="mt-8">
              <Link href="/about" className="btn-secondary">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
