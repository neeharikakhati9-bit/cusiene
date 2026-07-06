"use client";

import { create } from "zustand";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  tableId: string | null;
  customerName: string;
  notes: string;
  tax: number;

  /** Add a product to cart (or increment quantity if already present). */
  addItem: (product: { id: string; name: string; price: number }) => void;
  /** Remove a product from cart entirely. */
  removeItem: (productId: string) => void;
  /** Update the quantity of a cart item. Removes item if quantity <= 0. */
  updateQuantity: (productId: string, quantity: number) => void;
  /** Clear the entire cart. */
  clearCart: () => void;

  setTableId: (id: string | null) => void;
  setCustomerName: (name: string) => void;
  setNotes: (notes: string) => void;
  setTax: (tax: number) => void;

  /** Total number of items (sum of quantities). */
  itemCount: () => number;
  /** Subtotal sum of price × quantity. */
  subtotal: () => number;
  /** Total with tax. */
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  tableId: null,
  customerName: "",
  notes: "",
  tax: 0,

  addItem: (product) =>
    set((s) => {
      const existing = s.items.find((i) => i.productId === product.id);
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return {
        items: [
          ...s.items,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
          },
        ],
      };
    }),

  removeItem: (productId) =>
    set((s) => ({
      items: s.items.filter((i) => i.productId !== productId),
    })),

  updateQuantity: (productId, quantity) =>
    set((s) => {
      if (quantity <= 0) {
        return { items: s.items.filter((i) => i.productId !== productId) };
      }
      return {
        items: s.items.map((i) =>
          i.productId === productId ? { ...i, quantity } : i
        ),
      };
    }),

  clearCart: () =>
    set({
      items: [],
      tableId: null,
      customerName: "",
      notes: "",
      tax: 0,
    }),

  setTableId: (id) => set({ tableId: id }),
  setCustomerName: (name) => set({ customerName: name }),
  setNotes: (notes) => set({ notes }),
  setTax: (tax) => set({ tax }),

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
  subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  total: () => {
    const s = get();
    return s.subtotal() + s.tax;
  },
}));
