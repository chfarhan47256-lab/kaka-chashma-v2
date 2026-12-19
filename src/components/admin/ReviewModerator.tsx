"use client";

import { useState } from "react";
import { toast } from "sonner";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  is_approved: boolean;
  is_verified_purchase: boolean;
  created_at: string;
  product: { name: string; slug: string } | null;
  profile: { full_name: string | null; email: string } | null;
}

export function ReviewModerator({ initialReviews }: { initialReviews: Review[] }) {
  const [reviews, setReviews] = useState(initialReviews);

  const moderate = async (id: string, is_approved: boolean) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_approved }),
      });
      if (!res.ok) throw new Error("Failed");
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, is_approved } : r)));
      toast.success(is_approved ? "Review approved" : "Review unapproved");
    } catch {
      toast.error("Failed to update review");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast.success("Review deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-4">
      {reviews.length === 0 ? (
        <div className="bg-white border border-border p-8 text-center text-muted-foreground text-sm">
          No reviews yet
        </div>
      ) : (
        reviews.map((r) => (
          <div key={r.id} className="bg-white border border-border p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "text-brand-gold fill-brand-gold" : "text-border"}`} viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  {r.is_verified_purchase && (
                    <span className="text-[10px] uppercase tracking-wider bg-green-100 text-green-800 px-1.5 py-0.5">Verified</span>
                  )}
                  <span className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 ${r.is_approved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                    {r.is_approved ? "Approved" : "Pending"}
                  </span>
                </div>
                {r.title && <p className="text-sm font-medium">{r.title}</p>}
                {r.content && <p className="text-sm text-muted-foreground mt-1">{r.content}</p>}
                <p className="text-xs text-muted-foreground mt-2">
                  {r.profile?.full_name || r.profile?.email || "Anonymous"} · {r.product?.name || "Product"} ·{" "}
                  {new Date(r.created_at).toLocaleDateString("en-PK")}
                </p>
              </div>
              <div className="flex gap-2">
                {!r.is_approved && (
                  <button onClick={() => moderate(r.id, true)} className="text-xs font-medium text-green-700 hover:underline">
                    Approve
                  </button>
                )}
                {r.is_approved && (
                  <button onClick={() => moderate(r.id, false)} className="text-xs font-medium text-amber-700 hover:underline">
                    Unapprove
                  </button>
                )}
                <button onClick={() => remove(r.id)} className="text-xs font-medium text-red-600 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
