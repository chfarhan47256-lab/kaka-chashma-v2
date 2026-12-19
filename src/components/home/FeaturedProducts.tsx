import Link from "next/link";
import { getFeaturedProducts } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

export async function FeaturedProducts() {
  const products = await getFeaturedProducts(4);

  if (products.length === 0) {
    return (
      <section className="section-padding bg-brand-cream">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
                Curated Selection
              </p>
              <h2 className="heading-section text-brand-black">
                Featured Products
              </h2>
            </div>
          </div>
          <div className="text-center py-12 border border-dashed border-border">
            <p className="text-sm text-muted-foreground">
              No featured products yet. Add products in the admin dashboard and
              mark them as featured.
            </p>
            <Link
              href="/shop"
              className="inline-block mt-4 text-sm font-medium text-brand-gold hover:text-brand-black"
            >
              Browse Shop →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding bg-brand-cream">
      <div className="container-custom">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
              Curated Selection
            </p>
            <h2 className="heading-section text-brand-black">
              Featured Products
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden sm:inline-flex text-sm font-medium tracking-wide text-brand-black hover:text-brand-gold transition-colors underline underline-offset-4"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link href="/shop" className="btn-secondary inline-flex">
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
