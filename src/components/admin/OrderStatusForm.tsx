"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
  "refunded",
];

interface OrderStatusFormProps {
  orderId: string;
  currentStatus: string;
  courierName: string;
  trackingNumber: string;
  adminNotes: string;
}

export function OrderStatusForm({
  orderId,
  currentStatus,
  courierName: initialCourier,
  trackingNumber: initialTracking,
  adminNotes: initialNotes,
}: OrderStatusFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [courierName, setCourierName] = useState(initialCourier);
  const [trackingNumber, setTrackingNumber] = useState(initialTracking);
  const [adminNotes, setAdminNotes] = useState(initialNotes);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          courier_name: courierName || null,
          tracking_number: trackingNumber || null,
          admin_notes: adminNotes || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");

      toast.success("Order updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mt-1.5 flex h-11 w-full border border-border bg-white px-4 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="courier">Courier Company</Label>
          <Input
            id="courier"
            value={courierName}
            onChange={(e) => setCourierName(e.target.value)}
            placeholder="e.g. TCS, Leopards, Call Courier"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="tracking">Tracking Number</Label>
          <Input
            id="tracking"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            className="mt-1.5"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Admin Notes</Label>
        <textarea
          id="notes"
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          rows={3}
          className="mt-1.5 w-full border border-border bg-white px-4 py-3 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Updating..." : "Update Order"}
      </Button>
    </form>
  );
}
