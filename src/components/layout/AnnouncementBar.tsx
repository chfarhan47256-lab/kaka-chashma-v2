"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="relative bg-brand-black text-white">
      <div className="container-custom flex items-center justify-center py-2.5 pr-10">
        <p className="text-center text-xs font-medium tracking-wide sm:text-sm">
          Free shipping on orders over{" "}
          <span className="text-brand-gold">Rs. 5,000</span>
          <span className="mx-2 hidden sm:inline">·</span>
          <span className="hidden sm:inline">New collection now available</span>
        </p>
        <button
          onClick={() => setVisible(false)}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white transition-colors"
          aria-label="Dismiss announcement"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
