import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-brand-cream">
      <div className="absolute inset-0 bg-gradient-to-r from-brand-cream via-brand-cream/90 to-transparent z-10" />
      <div className="absolute inset-0">
        <div className="h-full w-full bg-gradient-to-br from-brand-sand via-brand-beige to-brand-cream" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-3/4 opacity-20">
          <div className="w-full h-full rounded-full border border-brand-gold/30" />
        </div>
      </div>

      <div className="container-custom relative z-20 py-20 md:py-28">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-brand-gold">
            Premium Eyewear Collection
          </p>
          <h1 className="heading-display text-brand-black leading-[1.1]">
            SEE THE WORLD
            <br />
            <span className="font-light italic">DIFFERENTLY.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-brand-muted md:text-lg">
            Discover eyewear that defines your style. Crafted for those who
            appreciate the finer details.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/shop" className="btn-primary">
              Explore Collection
            </Link>
            <Link href="/shop?new=1" className="btn-secondary">
              New Arrivals
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent" />
    </section>
  );
}
