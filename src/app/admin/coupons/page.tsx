import { createClient } from "@/lib/supabase/server";
import { CouponManager } from "@/components/admin/CouponManager";

export default async function AdminCouponsPage() {
  const supabase = await createClient();
  const { data: coupons } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-brand-black">Coupons</h1>
        <p className="text-sm text-muted-foreground mt-1">Create and manage discount codes</p>
      </div>
      <CouponManager initialCoupons={coupons || []} />
    </div>
  );
}
