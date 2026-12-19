import Link from "next/link";

export function PromoBanner() {
  return (
    <section className="relative overflow-hidden bg-brand-black">
      <div className="container-custom py-20 md:py-28">
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-4">
            Limited Time
          </p>
          <h2 className="font-display text-3xl md:text-5xl font-medium text-white leading-tight">
            Elevate Your Style
            <br />
            <span className="font-light italic">This Season</span>
          </h2>
          <p className="mt-6 text-white/60 max-w-md mx-auto">
            Enjoy exclusive discounts on selected premium frames. Free shipping
            on orders over Rs. 5,000.
          </p>
          <div className="mt-10">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-brand-gold px-8 py-3.5 text-sm font-medium uppercase tracking-wider text-brand-black transition-all hover:bg-brand-gold-light"
            >
              Shop the Sale
            </Link>
          </div>
        </div>
      </div>
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-brand-gold/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-gold/5 rounded-full translate-x-1/3 translate-y-1/3" />
    </section>
  );
}
