import { createClient } from "@/lib/supabase/server";
import { ReviewModerator } from "@/components/admin/ReviewModerator";

export default async function AdminReviewsPage() {
  const supabase = await createClient();
  const { data: reviews } = await supabase
    .from("reviews")
    .select(`
      id, rating, title, content, is_approved, is_verified_purchase, created_at,
      product:products(name, slug),
      profile:profiles(full_name, email)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-brand-black">Reviews</h1>
        <p className="text-sm text-muted-foreground mt-1">Moderate customer reviews</p>
      </div>
      <ReviewModerator initialReviews={(reviews as never[]) || []} />
    </div>
  );
}
