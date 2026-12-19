const reviews = [
  {
    id: 1,
    name: "Ahmed K.",
    rating: 5,
    text: "Absolutely love my new aviators. The quality is exceptional and they arrived perfectly packaged. Will definitely order again.",
    product: "Classic Aviator Gold",
  },
  {
    id: 2,
    name: "Sara M.",
    rating: 5,
    text: "Finally found sunglasses that actually look premium. The wayfarers are lightweight and stylish. Highly recommend KAKA CHASHMA.",
    product: "Modern Wayfarer Black",
  },
  {
    id: 3,
    name: "Hassan R.",
    rating: 4,
    text: "Great selection and fast delivery. The round frames suit my face perfectly. Customer service was also very helpful.",
    product: "Vintage Round Tortoise",
  },
];

export function CustomerReviews() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="text-center mb-12 md:mb-16">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
            Testimonials
          </p>
          <h2 className="heading-section text-brand-black">
            What Our Customers Say
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="border border-border bg-brand-cream/50 p-8"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    className={`h-4 w-4 ${
                      i < review.rating
                        ? "text-brand-gold fill-brand-gold"
                        : "text-border"
                    }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-brand-dark mb-6">
                &ldquo;{review.text}&rdquo;
              </p>
              <div>
                <p className="text-sm font-medium text-brand-black">
                  {review.name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {review.product}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
