"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface SettingsFormProps {
  initialSettings: Record<string, unknown>;
  shipping: { base_charge: number; free_shipping_threshold: number; name: string };
}

export function SettingsForm({ initialSettings, shipping }: SettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const announcement = (initialSettings.announcement_bar as { enabled?: boolean; message?: string }) || {};
  const [form, setForm] = useState({
    storeName: String(initialSettings.store_name || "KAKA CHASHMA").replace(/"/g, ""),
    contactEmail: String(initialSettings.contact_email || "").replace(/"/g, ""),
    contactPhone: String(initialSettings.contact_phone || "").replace(/"/g, ""),
    announcementEnabled: announcement.enabled ?? true,
    announcementMessage: announcement.message || "Free shipping on orders over Rs. 5,000",
    baseCharge: String(shipping.base_charge || 250),
    freeThreshold: String(shipping.free_shipping_threshold || 5000),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest">Store Info</h2>
        <div>
          <Label htmlFor="storeName">Store Name</Label>
          <Input id="storeName" value={form.storeName} onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))} className="mt-1.5" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="contactEmail">Contact Email</Label>
            <Input id="contactEmail" type="email" value={form.contactEmail} onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="contactPhone">Contact Phone</Label>
            <Input id="contactPhone" value={form.contactPhone} onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))} className="mt-1.5" />
          </div>
        </div>
      </section>

      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest">Announcement Bar</h2>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.announcementEnabled} onChange={(e) => setForm((p) => ({ ...p, announcementEnabled: e.target.checked }))} className="h-4 w-4" />
          <span className="text-sm">Enabled</span>
        </label>
        <div>
          <Label htmlFor="announcementMessage">Message</Label>
          <Input id="announcementMessage" value={form.announcementMessage} onChange={(e) => setForm((p) => ({ ...p, announcementMessage: e.target.value }))} className="mt-1.5" />
        </div>
      </section>

      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest">Shipping</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="baseCharge">Base Charge (PKR)</Label>
            <Input id="baseCharge" type="number" value={form.baseCharge} onChange={(e) => setForm((p) => ({ ...p, baseCharge: e.target.value }))} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="freeThreshold">Free Shipping Threshold (PKR)</Label>
            <Input id="freeThreshold" type="number" value={form.freeThreshold} onChange={(e) => setForm((p) => ({ ...p, freeThreshold: e.target.value }))} className="mt-1.5" />
          </div>
        </div>
      </section>

      <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Settings"}</Button>
    </form>
  );
}
