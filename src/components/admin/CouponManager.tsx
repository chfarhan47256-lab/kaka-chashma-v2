"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { formatPriceCompact } from "@/lib/utils";

interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  minimum_purchase: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
}

export function CouponManager({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initialCoupons);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    code: "",
    description: "",
    discount_type: "percentage" as "percentage" | "fixed",
    discount_value: "",
    minimum_purchase: "0",
    max_uses: "",
    expires_at: "",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.toUpperCase().trim(),
          description: form.description || null,
          discount_type: form.discount_type,
          discount_value: parseFloat(form.discount_value),
          minimum_purchase: parseFloat(form.minimum_purchase) || 0,
          max_uses: form.max_uses ? parseInt(form.max_uses, 10) : null,
          expires_at: form.expires_at || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setCoupons((prev) => [data.coupon, ...prev]);
      setForm({ code: "", description: "", discount_type: "percentage", discount_value: "", minimum_purchase: "0", max_uses: "", expires_at: "" });
      setShowForm(false);
      toast.success("Coupon created");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !isActive }),
      });
      if (!res.ok) throw new Error("Failed");
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: !isActive } : c)));
      toast.success(isActive ? "Deactivated" : "Activated");
    } catch {
      toast.error("Failed to update");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Create Coupon"}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-border p-6 space-y-4 max-w-lg">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="code">Code *</Label>
              <Input id="code" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))} required className="mt-1.5 font-mono" placeholder="SUMMER20" />
            </div>
            <div className="col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="discount_type">Type *</Label>
              <select id="discount_type" value={form.discount_type} onChange={(e) => setForm((p) => ({ ...p, discount_type: e.target.value as "percentage" | "fixed" }))} className="mt-1.5 flex h-11 w-full border border-border bg-white px-4 text-sm">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (PKR)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="discount_value">Value *</Label>
              <Input id="discount_value" type="number" min="0" step="0.01" value={form.discount_value} onChange={(e) => setForm((p) => ({ ...p, discount_value: e.target.value }))} required className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="minimum_purchase">Min. Purchase (PKR)</Label>
              <Input id="minimum_purchase" type="number" min="0" value={form.minimum_purchase} onChange={(e) => setForm((p) => ({ ...p, minimum_purchase: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="max_uses">Max Uses</Label>
              <Input id="max_uses" type="number" min="1" value={form.max_uses} onChange={(e) => setForm((p) => ({ ...p, max_uses: e.target.value }))} placeholder="Unlimited" className="mt-1.5" />
            </div>
            <div className="col-span-2">
              <Label htmlFor="expires_at">Expires At</Label>
              <Input id="expires_at" type="datetime-local" value={form.expires_at} onChange={(e) => setForm((p) => ({ ...p, expires_at: e.target.value }))} className="mt-1.5" />
            </div>
          </div>
          <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Coupon"}</Button>
        </form>
      )}

      <div className="bg-white border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Code</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Discount</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Min.</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Uses</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Expires</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Status</th>
              <th className="p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {coupons.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No coupons yet</td></tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-mono font-medium">{c.code}</td>
                  <td className="p-4">
                    {c.discount_type === "percentage" ? `${c.discount_value}%` : formatPriceCompact(Number(c.discount_value))}
                  </td>
                  <td className="p-4">{formatPriceCompact(Number(c.minimum_purchase))}</td>
                  <td className="p-4">{c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {c.expires_at ? new Date(c.expires_at).toLocaleDateString("en-PK") : "—"}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium ${c.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                      {c.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4">
                    <button onClick={() => toggleActive(c.id, c.is_active)} className="text-xs text-brand-gold hover:text-brand-black">
                      {c.is_active ? "Deactivate" : "Activate"}
                    </button>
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
