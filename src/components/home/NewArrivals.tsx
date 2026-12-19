import Link from "next/link";
import { getNewArrivals } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

export async function NewArrivals() {
  const products = await getNewArrivals(4);

  if (products.length === 0) {
    return (
      <section className="section-padding bg-white">
        <div className="container-custom">
          <div className="text-center mb-12 md:mb-16">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
              Just In
            </p>
            <h2 className="heading-section text-brand-black">New Arrivals</h2>
          </div>
          <div className="text-center py-12 border border-dashed border-border">
            <p className="text-sm text-muted-foreground">
              No new arrivals yet. Mark products as new arrivals in the admin
              dashboard.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="text-center mb-12 md:mb-16">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
            Just In
          </p>
          <h2 className="heading-section text-brand-black">New Arrivals</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/shop?new=1" className="btn-secondary inline-flex">
            View All New Arrivals
          </Link>
        </div>
      </div>
    </section>
  );
}
