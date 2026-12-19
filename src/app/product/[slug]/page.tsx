import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductInfo } from "@/components/product/ProductInfo";
import { ProductCard } from "@/components/product/ProductCard";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/products";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description:
      product.short_description ||
      product.description?.slice(0, 160) ||
      `Buy ${product.name} at KAKA CHASHMA`,
    openGraph: {
      title: product.name,
      description: product.short_description || undefined,
      images: product.images?.[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const related = await getRelatedProducts(
    product.id,
    product.category_id,
    4
  );

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="container-custom py-10 md:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Gallery */}
            <ProductGallery
              images={product.images || []}
              productName={product.name}
            />

            {/* Product Info */}
            <ProductInfo product={product} />
          </div>

          {/* Description & Specs */}
          {(product.description ||
            (product.specifications &&
              Object.keys(product.specifications).length > 0)) && (
            <div className="mt-16 border-t border-border pt-12">
              <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
                {product.description && (
                  <div>
                    <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
                      Description
                    </h2>
                    <div className="prose prose-sm text-brand-muted leading-relaxed whitespace-pre-line">
                      {product.description}
                    </div>
                  </div>
                )}
                {product.specifications &&
                  Object.keys(product.specifications).length > 0 && (
                    <div>
                      <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black mb-4">
                        Specifications
                      </h2>
                      <dl className="space-y-3">
                        {Object.entries(product.specifications).map(
                          ([key, value]) => (
                            <div
                              key={key}
                              className="flex justify-between border-b border-border pb-2"
                            >
                              <dt className="text-sm text-muted-foreground capitalize">
                                {key.replace(/_/g, " ")}
                              </dt>
                              <dd className="text-sm font-medium text-brand-black">
                                {value}
                              </dd>
                            </div>
                          )
                        )}
                      </dl>
                    </div>
                  )}
              </div>
            </div>
          )}

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-20">
              <h2 className="heading-section text-brand-black mb-8 text-center">
                You May Also Like
              </h2>
              <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
