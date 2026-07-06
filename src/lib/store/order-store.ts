"use client";

import { create } from "zustand";

interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  product: { id: string; name: string; image: string | null };
}

interface TableRef {
  id: string;
  name: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: number;
  status: string;
  tableId: string | null;
  table: TableRef | null;
  customerName: string | null;
  notes: string | null;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

interface OrderState {
  activeOrders: OrderRecord[];
  orderHistory: OrderRecord[];
  currentOrder: OrderRecord | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;

  fetchActiveOrders: () => Promise<void>;
  fetchOrderHistory: () => Promise<void>;
  fetchOrder: (id: string) => Promise<void>;
  createOrder: (input: {
    items: { productId: string; quantity: number }[];
    tableId?: string | null;
    customerName?: string;
    notes?: string;
    tax?: number;
  }) => Promise<OrderRecord | null>;
  updateOrderStatus: (id: string, status: string) => Promise<boolean>;
  clearError: () => void;
}

/** Polling interval in ms. */
const POLL_INTERVAL = 10_000;

export const useOrderStore = create<OrderState>((set, get) => ({
  activeOrders: [],
  orderHistory: [],
  currentOrder: null,
  isLoading: false,
  isSubmitting: false,
  error: null,

  fetchActiveOrders: async () => {
    try {
      const res = await fetch("/api/orders?status=active&sortBy=createdAt&sortOrder=asc&pageSize=50");
      if (!res.ok) throw new Error("Failed to fetch active orders");
      const json = await res.json();
      set({ activeOrders: json.items || [] });
    } catch {
      // silent — next poll will retry
    }
  },

  fetchOrderHistory: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/orders?status=completed&sortBy=updatedAt&sortOrder=desc&pageSize=50");
      if (!res.ok) throw new Error("Failed to fetch order history");
      const json = await res.json();
      set({ orderHistory: json.items || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchOrder: async (id) => {
    try {
      const res = await fetch(`/api/orders/${id}`);
      if (!res.ok) throw new Error("Order not found");
      const order = await res.json();
      set({ currentOrder: order });
    } catch {
      set({ currentOrder: null });
    }
  },

  createOrder: async (input) => {
    set({ isSubmitting: true, error: null });
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || err.message || "Failed to create order");
      }
      const order = await res.json();
      // Refresh active orders
      await get().fetchActiveOrders();
      set({ isSubmitting: false });
      return order;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create order";
      set({ error: message, isSubmitting: false });
      return null;
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update status");
      }
      // Refresh both lists
      await get().fetchActiveOrders();
      await get().fetchOrderHistory();
      return true;
    } catch {
      return false;
    }
  },

  clearError: () => set({ error: null }),
}));

/** Start polling for active orders. Call once at the orders page mount. */
let pollTimer: ReturnType<typeof setInterval> | null = null;

export function startOrderPolling() {
  if (pollTimer) return;
  const { fetchActiveOrders } = useOrderStore.getState();
  fetchActiveOrders(); // immediate fetch
  pollTimer = setInterval(() => {
    useOrderStore.getState().fetchActiveOrders();
  }, POLL_INTERVAL);
}

export function stopOrderPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}
