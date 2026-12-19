"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="bg-brand-black text-white px-6 py-2 text-sm uppercase tracking-wider hover:bg-brand-dark"
    >
      Print Invoice
    </button>
  );
}
