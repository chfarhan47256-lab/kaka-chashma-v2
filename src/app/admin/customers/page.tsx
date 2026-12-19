import { createClient } from "@/lib/supabase/server";

export default async function AdminCustomersPage() {
  const supabase = await createClient();
  const { data: customers, count } = await supabase
    .from("profiles")
    .select("id, email, full_name, phone, created_at, role", { count: "exact" })
    .eq("role", "customer")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-brand-black">Customers</h1>
        <p className="text-sm text-muted-foreground mt-1">{count || 0} customers</p>
      </div>

      <div className="bg-white border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Name</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Email</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Phone</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(customers || []).length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No customers yet</td></tr>
            ) : (
              customers?.map((c) => (
                <tr key={c.id} className="hover:bg-brand-cream/30">
                  <td className="p-4 font-medium">{c.full_name || "—"}</td>
                  <td className="p-4 text-muted-foreground">{c.email}</td>
                  <td className="p-4 text-muted-foreground">{c.phone || "—"}</td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {new Date(c.created_at).toLocaleDateString("en-PK")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
