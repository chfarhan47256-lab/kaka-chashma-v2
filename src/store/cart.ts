"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string | null;
  color?: string;
  quantity: number;
  maxStock: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, color?: string) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const items = get().items;
        const existingIndex = items.findIndex(
          (i) => i.productId === item.productId && i.color === item.color
        );

        if (existingIndex > -1) {
          const updated = [...items];
          const newQty = Math.min(
            updated[existingIndex].quantity + (item.quantity || 1),
            item.maxStock
          );
          updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
          set({ items: updated });
        } else {
          set({
            items: [
              ...items,
              { ...item, quantity: Math.min(item.quantity || 1, item.maxStock) },
            ],
          });
        }
      },

      removeItem: (productId, color) => {
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.color === color)
          ),
        });
      },

      updateQuantity: (productId, quantity, color) => {
        if (quantity < 1) {
          get().removeItem(productId, color);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.productId === productId && i.color === color
              ? { ...i, quantity: Math.min(quantity, i.maxStock) }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: "kaka-chashma-cart",
    }
  )
);
