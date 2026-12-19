import Link from "next/link";
import Image from "next/image";
import { getCategories } from "@/lib/products";

const FALLBACK_IMAGES: Record<string, string> = {
  aviator:
    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
  wayfarer:
    "https://images.unsplash.com/photo-1577803645773-f96470509666?w=600&q=80",
  round:
    "https://images.unsplash.com/photo-1509695507497-903c140c2431?w=600&q=80",
  rectangle:
    "https://images.unsplash.com/photo-1574258495973-f010dfbb81cf?w=600&q=80",
};

export async function CategorySection() {
  const categories = await getCategories();

  const display =
    categories.length > 0
      ? categories.map((c) => ({
          name: c.name.replace(" Sunglasses", ""),
          href: `/shop?category=${c.slug}`,
          description: c.description || "",
          image:
            c.image_url ||
            FALLBACK_IMAGES[c.slug] ||
            FALLBACK_IMAGES.aviator,
        }))
      : [
          {
            name: "Aviator",
            href: "/shop?category=aviator",
            description: "Timeless pilot-inspired frames",
            image: FALLBACK_IMAGES.aviator,
          },
          {
            name: "Wayfarer",
            href: "/shop?category=wayfarer",
            description: "Iconic angular silhouettes",
            image: FALLBACK_IMAGES.wayfarer,
          },
          {
            name: "Round",
            href: "/shop?category=round",
            description: "Classic circular elegance",
            image: FALLBACK_IMAGES.round,
          },
          {
            name: "Rectangle",
            href: "/shop?category=rectangle",
            description: "Modern geometric precision",
            image: FALLBACK_IMAGES.rectangle,
          },
        ];

  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="text-center mb-12 md:mb-16">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
            Collections
          </p>
          <h2 className="heading-section text-brand-black">Find Your Frame</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {display.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group relative aspect-[3/4] overflow-hidden bg-brand-beige"
            >
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 640px) 100vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-black/70 via-brand-black/20 to-transparent z-10" />
              <div className="absolute bottom-0 left-0 right-0 z-20 p-6">
                <h3 className="font-serif text-xl text-white tracking-wide">
                  {category.name}
                </h3>
                {category.description && (
                  <p className="mt-1 text-sm text-white/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 line-clamp-2">
                    {category.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
