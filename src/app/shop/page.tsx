export const dynamic = "force-dynamic";
import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopFilters } from "@/components/product/ShopFilters";
import { getProducts, getCategories } from "@/lib/products";

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    min?: string;
    max?: string;
    page?: string;
    q?: string;
    stock?: string;
    new?: string;
  }>;
}

export const metadata = {
  title: "Shop All Sunglasses",
  description:
    "Browse our complete collection of premium sunglasses. Aviator, Wayfarer, Round, and Rectangle frames.",
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const limit = 12;

  const [{ products, total }, categories] = await Promise.all([
    getProducts({
      categorySlug: params.category,
      sort: (params.sort as "newest" | "price-asc" | "price-desc" | "popular" | "rating") || "newest",
      minPrice: params.min ? parseFloat(params.min) : undefined,
      maxPrice: params.max ? parseFloat(params.max) : undefined,
      inStock: params.stock === "1",
      newArrival: params.new === "1",
      search: params.q,
      page,
      limit,
    }),
    getCategories(),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        {/* Page Header */}
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-12 md:py-16">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-2">
              Collection
            </p>
            <h1 className="heading-section text-brand-black">
              {params.category
                ? categories.find((c) => c.slug === params.category)?.name ||
                  "Shop"
                : "All Sunglasses"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {total} {total === 1 ? "product" : "products"}
            </p>
          </div>
        </div>

        <div className="container-custom py-10 md:py-14">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Filters Sidebar */}
            <aside className="lg:w-64 flex-shrink-0">
              <Suspense fallback={<div className="h-40 animate-pulse bg-brand-cream" />}>
                <ShopFilters categories={categories} />
              </Suspense>
            </aside>

            {/* Product Grid */}
            <div className="flex-1">
              {products.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-lg font-medium text-brand-black mb-2">
                    No products found
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your filters or search terms.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-12 flex items-center justify-center gap-2">
                      {Array.from({ length: totalPages }).map((_, i) => {
                        const pageNum = i + 1;
                        const isActive = pageNum === page;
                        const search = new URLSearchParams();
                        if (params.category) search.set("category", params.category);
                        if (params.sort) search.set("sort", params.sort);
                        if (params.q) search.set("q", params.q);
                        search.set("page", String(pageNum));

                        return (
                          <a
                            key={pageNum}
                            href={`/shop?${search.toString()}`}
                            className={`flex h-10 w-10 items-center justify-center text-sm font-medium transition-colors ${
                              isActive
                                ? "bg-brand-black text-white"
                                : "border border-border text-brand-black hover:border-brand-black"
                            }`}
                          >
                            {pageNum}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
